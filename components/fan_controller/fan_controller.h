#pragma once

#include <ArduinoJson.h>
#include <cmath>
#include <string>
#include <vector>
#include <algorithm>
#include <cstring>
#include <cstdio>
#include <esphome/core/hal.h>
#include "esphome/core/component.h"
#include "driver/gpio.h"
#include "driver/ledc.h"
#include "esp_http_server.h"
#include "esp_timer.h"
#include "esp_log.h"
#include "nvs.h"
#include "nvs_flash.h"
#include "freertos/FreeRTOS.h"
#include "freertos/semphr.h"

namespace esphome {
namespace fan_controller {

class FanController : public esphome::Component {
 public:
  static constexpr int FAN_COUNT = 4;
  static constexpr int PWM_PINS[FAN_COUNT] = {0, 1, 3, 4};
  static constexpr int TACH_PINS[FAN_COUNT] = {5, 6, 7, 10};
  static constexpr uint32_t PWM_FREQUENCY = 25000;
  static constexpr uint32_t PWM_MAX_DUTY = 1023;
  static constexpr uint32_t USB_TIMEOUT_MS = 15000;
  static constexpr uint32_t RPM_INTERVAL_MS = 1000;
  static constexpr const char *VIRTUAL_TEST_SOURCE = "__virtual_test__";

  FanController() {
    config_.to<JsonObject>();
    disks_.to<JsonArray>();
    for (int i = 0; i < FAN_COUNT; ++i) {
      rpm_[i] = 0;
      pwm_[i] = 100;
      pulse_count_[i] = 0;
      last_pulse_count_[i] = 0;
    }
  }

  // Start network services only after Wi-Fi and ESPHome API are initialized.
  float get_setup_priority() const override { return setup_priority::AFTER_WIFI - 1.0f; }

  void setup() override { begin(); }
  void loop() override { tick(); }

  void begin() {
    mutex_ = xSemaphoreCreateMutex();
    loadConfig_();
    initPwm_();
    initTach_();
    startHttp_();
    last_usb_ms_ = 0;
    last_rpm_ms_ = millis();
    for (int i = 0; i < FAN_COUNT; ++i) {
      if (fanConfig_(i)["enabled"] | (i < 2)) {
        kick_until_[i] = millis() + (uint32_t)(fanConfig_(i)["kick_s"] | 2) * 1000UL;
      }
    }
    ESP_LOGI(TAG, "Fan controller ready; API port 8788");
  }

  void updateTemperatures(const std::string &json) {
    if (!mutex_ || xSemaphoreTake(mutex_, pdMS_TO_TICKS(100)) != pdTRUE) return;
    JsonDocument incoming;
    if (deserializeJson(incoming, json)) { xSemaphoreGive(mutex_); return; }
    JsonArray source = incoming.as<JsonArray>();
    if (source.isNull()) { xSemaphoreGive(mutex_); return; }

    disks_.clear();
    JsonArray target = disks_.to<JsonArray>();
    for (JsonObjectConst item : source) {
      const char *id = item["id"] | "";
      float temp = item["temp"] | NAN;
      if (!id[0] || !std::isfinite(temp) || temp < -20.0f || temp > 150.0f) continue;
      JsonObject disk = target.add<JsonObject>();
      disk["id"] = id;
      disk["temp"] = temp;
    }
    last_usb_ms_ = millis();
    if (target.size() > 0) ++usb_update_count_;
    xSemaphoreGive(mutex_);
  }

  void tick() {
    if (!mutex_ || xSemaphoreTake(mutex_, 0) != pdTRUE) return;
    const uint32_t now = millis();
    if (now - last_rpm_ms_ >= RPM_INTERVAL_MS) {
      const uint32_t elapsed = now - last_rpm_ms_;
      for (int i = 0; i < FAN_COUNT; ++i) {
        const uint32_t count = pulse_count_[i];
        const uint32_t delta = count - last_pulse_count_[i];
        last_pulse_count_[i] = count;
        const JsonObjectConst fan = fanConfig_(i);
        const uint8_t ppr = fan["ppr"] | 2;
        rpm_[i] = ppr ? (uint32_t)((uint64_t)delta * 60000ULL / ((uint64_t)ppr * elapsed)) : 0;
      }
      last_rpm_ms_ = now;
    }

    if (now - last_control_ms_ < 500) { xSemaphoreGive(mutex_); return; }
    last_control_ms_ = now;

    for (int i = 0; i < FAN_COUNT; ++i) {
      JsonObjectConst fan = fanConfig_(i);
      if (!(fan["enabled"] | (i < 2))) {
        setPwm_(i, 0);
        current_temp_[i] = NAN;
        failsafe_[i] = false;
        continue;
      }

      const uint32_t timeout_ms = (uint32_t)(config_["usb_timeout_s"] | 15) * 1000UL;
      bool safe = false;
      float temperature = NAN;
      JsonArrayConst sources = fan["sources"].as<JsonArrayConst>();
      if (sources.isNull() || sources.size() == 0) {
        safe = true;
      } else {
        float sum = 0;
        size_t found = 0;
        for (JsonVariantConst source : sources) {
          const char *wanted = source.as<const char *>();
          bool matched = false;
          if (wanted && strcmp(wanted, VIRTUAL_TEST_SOURCE) == 0) {
            sum += virtual_test_temp_;
            ++found;
            matched = true;
          } else if (last_usb_ms_ && now - last_usb_ms_ <= timeout_ms) {
            for (JsonObjectConst disk : disks_.as<JsonArrayConst>()) {
              if (wanted && strcmp(wanted, disk["id"] | "") == 0) {
                const float value = disk["temp"] | NAN;
                if (std::isfinite(value)) {
                  sum += value;
                  ++found;
                  matched = true;
                }
                break;
              }
            }
          }
          if (!matched) {
            safe = true;
            break;
          }
        }
        if (!safe && found) temperature = sum / found;
        else safe = true;
      }

      int target = safe ? (int)(fan["failsafe_pwm"] | 100) : curvePwm_(fan, temperature);
      const char *mode = fan["mode"] | "auto";
      if (!safe && strcmp(mode, "manual") == 0) {
        target = fan["manual_pwm"] | target;
      }
      if (!safe) {
        const int min_pwm = fan["min_pwm"] | 0;
        const int max_pwm = fan["max_pwm"] | 100;
        if (target > 0) target = std::max(min_pwm, target);
        target = std::max(0, std::min(100, std::min(max_pwm, target)));
      } else {
        target = std::max(0, std::min(100, target));
      }
      if (now < kick_until_[i]) target = std::max(target, (int)(fan["kick_pwm"] | 100));
      setPwm_(i, target);
      current_temp_[i] = temperature;
      failsafe_[i] = safe;
    }
    xSemaphoreGive(mutex_);
  }

 private:
  static constexpr const char *TAG = "fan_ctrl";
  JsonDocument config_;
  JsonDocument disks_;
  uint32_t rpm_[FAN_COUNT]{};
  uint32_t pwm_[FAN_COUNT]{};
  float current_temp_[FAN_COUNT]{NAN, NAN, NAN, NAN};
  bool failsafe_[FAN_COUNT]{true, true, true, true};
  float virtual_test_temp_ = 40.0f;
  uint32_t last_usb_ms_ = 0;
  uint32_t usb_update_count_ = 0;
  uint32_t last_rpm_ms_ = 0;
  uint32_t last_control_ms_ = 0;
  uint32_t last_pulse_count_[FAN_COUNT]{};
  uint32_t kick_until_[FAN_COUNT]{};
  // TACH pulses are spaced far apart at normal fan speeds. Reject
  // edges closer than 5 ms (equivalent to >6000 RPM at 2 PPR) so 25 kHz
  // PWM coupling cannot inflate the RPM counter.
  static constexpr uint32_t TACH_MIN_INTERVAL_US = 5000;
  static volatile uint32_t pulse_count_[FAN_COUNT];
  static volatile uint32_t last_tach_pulse_us_[FAN_COUNT];
  httpd_handle_t http_ = nullptr;
  SemaphoreHandle_t mutex_ = nullptr;

  JsonObjectConst fanConfig_(int index) const {
    JsonArrayConst fans = config_["fans"].as<JsonArrayConst>();
    if (index >= 0 && index < (int)fans.size()) return fans[index].as<JsonObjectConst>();
    return JsonObjectConst();
  }

  void defaults_() {
    config_.clear();
    JsonObject root = config_.to<JsonObject>();
    root["version"] = 1;
    root["usb_timeout_s"] = 15;
    JsonArray fans = root["fans"].to<JsonArray>();
    for (int i = 0; i < FAN_COUNT; ++i) {
      JsonObject fan = fans.add<JsonObject>();
      char name[16];
      snprintf(name, sizeof(name), "Fan %d", i + 1);
      fan["name"] = name;
      fan["enabled"] = i < 2;
      fan["mode"] = "auto";
      fan["min_pwm"] = 20;
      fan["max_pwm"] = 100;
      fan["failsafe_pwm"] = 100;
      fan["manual_pwm"] = 50;
      fan["ppr"] = 2;
      fan["kick_pwm"] = 100;
      fan["kick_s"] = 2;
      fan["invert_pwm"] = false;
      fan["sources"].to<JsonArray>();
      JsonArray curve = fan["curve"].to<JsonArray>();
      addPoint_(curve, 30, 25);
      addPoint_(curve, 40, 35);
      addPoint_(curve, 50, 55);
      addPoint_(curve, 60, 75);
      addPoint_(curve, 70, 100);
    }
  }

  static void addPoint_(JsonArray &curve, float temp, int pwm) {
    JsonObject point = curve.add<JsonObject>();
    point["temp"] = temp;
    point["pwm"] = pwm;
  }

  void loadConfig_() {
    esp_err_t err = nvs_flash_init();
    if (err == ESP_ERR_NVS_NO_FREE_PAGES || err == ESP_ERR_NVS_NEW_VERSION_FOUND) {
      nvs_flash_erase();
      nvs_flash_init();
    }
    nvs_handle_t handle;
    if (nvs_open("fan_ctrl", NVS_READONLY, &handle) != ESP_OK) {
      defaults_();
      return;
    }
    size_t required = 0;
    if (nvs_get_str(handle, "config", nullptr, &required) != ESP_OK || required < 2 || required > 12000) {
      nvs_close(handle);
      defaults_();
      return;
    }
    std::string stored(required, '\0');
    if (nvs_get_str(handle, "config", stored.data(), &required) != ESP_OK ||
        deserializeJson(config_, stored.c_str())) {
      defaults_();
    } else {
      normalizeConfig_();
    }
    nvs_close(handle);
  }

  esp_err_t saveConfig_(JsonVariantConst source_config) {
    // Keep the virtual test source runtime-only: never restore it after reboot.
    JsonDocument persistent_config;
    persistent_config.set(source_config);
    JsonArray persistent_fans = persistent_config["fans"].as<JsonArray>();
    for (JsonObject fan : persistent_fans) {
      JsonArray sources = fan["sources"].as<JsonArray>();
      for (size_t i = sources.size(); i > 0; --i) {
        const char *source = sources[i - 1] | "";
        if (strcmp(source, VIRTUAL_TEST_SOURCE) == 0) sources.remove(i - 1);
      }
    }
    std::string serialized;
    serializeJson(persistent_config, serialized);
    nvs_handle_t handle;
    esp_err_t err = nvs_open("fan_ctrl", NVS_READWRITE, &handle);
    if (err != ESP_OK) return err;

    err = nvs_set_str(handle, "config", serialized.c_str());
    if (err == ESP_OK) err = nvs_commit(handle);
    nvs_close(handle);
    return err;
  }

  void normalizeConfig_() {
    JsonArray fans = config_["fans"].as<JsonArray>();
    if (fans.isNull() || fans.size() != FAN_COUNT) {
      defaults_();
      return;
    }
    for (JsonObject fan : fans) {
      if (!fan["sources"].is<JsonArray>()) fan["sources"].to<JsonArray>();
      if (!fan["curve"].is<JsonArray>() || fan["curve"].as<JsonArray>().size() < 2) {
        JsonArray curve = fan["curve"].to<JsonArray>();
        curve.clear();
        addPoint_(curve, 30, 25);
        addPoint_(curve, 50, 55);
        addPoint_(curve, 70, 100);
      }
    }
  }

  int curvePwm_(JsonObjectConst fan, float temp) const {
    JsonArrayConst curve = fan["curve"].as<JsonArrayConst>();
    if (curve.isNull() || curve.size() == 0 || !std::isfinite(temp)) return 100;
    float first_t = curve[0]["temp"] | 30.0f;
    int first_p = curve[0]["pwm"] | 25;
    if (temp <= first_t) return first_p;
    for (size_t i = 1; i < curve.size(); ++i) {
      float t1 = curve[i - 1]["temp"] | 0.0f;
      float t2 = curve[i]["temp"] | 0.0f;
      int p1 = curve[i - 1]["pwm"] | 0;
      int p2 = curve[i]["pwm"] | 0;
      if (temp <= t2) {
        if (t2 <= t1) return p2;
        return (int)lroundf(p1 + (temp - t1) * (p2 - p1) / (t2 - t1));
      }
    }
    return curve[curve.size() - 1]["pwm"] | 100;
  }

  void initPwm_() {
    ledc_timer_config_t timer = {};
    timer.speed_mode = LEDC_LOW_SPEED_MODE;
    timer.duty_resolution = LEDC_TIMER_10_BIT;
    timer.timer_num = LEDC_TIMER_0;
    timer.freq_hz = PWM_FREQUENCY;
    timer.clk_cfg = LEDC_AUTO_CLK;
    ledc_timer_config(&timer);

    for (int i = 0; i < FAN_COUNT; ++i) {
      ledc_channel_config_t channel = {};
      channel.gpio_num = PWM_PINS[i];
      channel.speed_mode = LEDC_LOW_SPEED_MODE;
      channel.channel = (ledc_channel_t)i;
      channel.intr_type = LEDC_INTR_DISABLE;
      channel.timer_sel = LEDC_TIMER_0;
      const bool enabled = fanConfig_(i)["enabled"] | (i < 2);
      const int initial_pwm = enabled ? (int)(fanConfig_(i)["failsafe_pwm"] | 100) : 0;
      const bool inverted = fanConfig_(i)["invert_pwm"] | false;
      channel.duty = (uint32_t)((uint64_t)(inverted ? 100 - initial_pwm : initial_pwm) * PWM_MAX_DUTY / 100);
      channel.hpoint = 0;
      ledc_channel_config(&channel);

      // 4-wire fan PWM is open-collector/open-drain: the fan's internal
      // pull-up drives the signal HIGH; ESP32 only pulls it LOW.
      // WARNING: ESP32-C3 GPIO is NOT 5 V tolerant. Direct connection is
      // safe only if the fan's PWM pull-up voltage is verified <= 3.3 V.
      // Keep the LEDC signal routed through the GPIO matrix. Do NOT use
      // gpio_set_direction() here: it switches the pad back to GPIO output
      // and disconnects the peripheral signal. gpio_od_enable() only sets
      // the pad's open-drain driver bit without changing the matrix routing.
      gpio_od_enable((gpio_num_t)PWM_PINS[i]);

      // Disable the ESP32's internal pull-up and pull-down. The fan's PWM
      // input pull-up provides the HIGH level; ESP32 only sinks the line.
      gpio_set_pull_mode((gpio_num_t)PWM_PINS[i], GPIO_FLOATING);

      setPwm_(i, initial_pwm);
    }
  }

  void initTach_() {
    gpio_config_t io = {};
    io.pin_bit_mask = 0;
    for (int i = 0; i < FAN_COUNT; ++i) io.pin_bit_mask |= (1ULL << TACH_PINS[i]);
    io.mode = GPIO_MODE_INPUT;
    io.pull_up_en = GPIO_PULLUP_ENABLE;
    io.pull_down_en = GPIO_PULLDOWN_DISABLE;
    io.intr_type = GPIO_INTR_NEGEDGE;
    gpio_config(&io);
    gpio_install_isr_service(ESP_INTR_FLAG_IRAM);
    for (int i = 0; i < FAN_COUNT; ++i) gpio_isr_handler_add((gpio_num_t)TACH_PINS[i], tachIsr_, (void *)(intptr_t)i);
  }

  static void IRAM_ATTR tachIsr_(void *arg);

  void setPwm_(int index, int percent) {
    percent = std::max(0, std::min(100, percent));
    pwm_[index] = percent;
    const bool inverted = fanConfig_(index)["invert_pwm"] | false;
    const uint32_t duty = (uint32_t)((uint64_t)(inverted ? 100 - percent : percent) * PWM_MAX_DUTY / 100);
    ledc_set_duty(LEDC_LOW_SPEED_MODE, (ledc_channel_t)index, duty);
    ledc_update_duty(LEDC_LOW_SPEED_MODE, (ledc_channel_t)index);
  }

  static esp_err_t cors_(httpd_req_t *req) {
    httpd_resp_set_hdr(req, "Access-Control-Allow-Origin", "*");
    httpd_resp_set_hdr(req, "Cache-Control", "no-store");
    httpd_resp_set_hdr(req, "Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    httpd_resp_set_hdr(req, "Access-Control-Allow-Headers", "Content-Type");
    return ESP_OK;
  }

  static esp_err_t optionsHandler_(httpd_req_t *req) {
    cors_(req);
    httpd_resp_sendstr(req, "");
    return ESP_OK;
  }

  static esp_err_t stateHandler_(httpd_req_t *req) {
    cors_(req);
    FanController *self = static_cast<FanController *>(req->user_ctx);
    if (!self->mutex_ || xSemaphoreTake(self->mutex_, pdMS_TO_TICKS(100)) != pdTRUE) {
      httpd_resp_set_status(req, "503 Service Unavailable");
      httpd_resp_sendstr(req, "Controller busy");
      return ESP_FAIL;
    }
    JsonDocument state;
    JsonObject root = state.to<JsonObject>();
    const uint32_t timeout_ms = (uint32_t)(self->config_["usb_timeout_s"] | 15) * 1000UL;
    root["usb_online"] = self->last_usb_ms_ && millis() - self->last_usb_ms_ <= timeout_ms;
    root["usb_age_ms"] = self->last_usb_ms_ ? millis() - self->last_usb_ms_ : 0;
    root["usb_update_count"] = self->usb_update_count_;
    root["test_temperature"] = self->virtual_test_temp_;
    JsonArray state_disks = root["disks"].to<JsonArray>();
    for (JsonObjectConst disk : self->disks_.as<JsonArrayConst>()) {
      JsonObject copy = state_disks.add<JsonObject>();
      copy["id"] = disk["id"];
      copy["temp"] = disk["temp"];
    }
    JsonObject virtual_disk = state_disks.add<JsonObject>();
    virtual_disk["id"] = VIRTUAL_TEST_SOURCE;
    virtual_disk["temp"] = self->virtual_test_temp_;
    JsonArray fans = root["fans"].to<JsonArray>();
    for (int i = 0; i < FAN_COUNT; ++i) {
      JsonObject item = fans.add<JsonObject>();
      item["index"] = i;
      char fallback_name[16];
      snprintf(fallback_name, sizeof(fallback_name), "Fan %d", i + 1);
      item["name"] = self->fanConfig_(i)["name"] | fallback_name;
      item["enabled"] = self->fanConfig_(i)["enabled"] | false;
      item["pwm"] = self->pwm_[i];
      item["rpm"] = self->rpm_[i];
      item["temperature"] = std::isfinite(self->current_temp_[i]) ? self->current_temp_[i] : -1;
      item["failsafe"] = self->failsafe_[i];
      item["pwm_pin"] = PWM_PINS[i];
      item["tach_pin"] = TACH_PINS[i];
    }
    std::string output;
    serializeJson(state, output);
    xSemaphoreGive(self->mutex_);
    httpd_resp_set_type(req, "application/json");
    httpd_resp_send(req, output.c_str(), output.size());
    return ESP_OK;
  }

  static esp_err_t testTemperaturePostHandler_(httpd_req_t *req) {
    cors_(req);
    FanController *self = static_cast<FanController *>(req->user_ctx);
    if (req->content_len <= 0 || req->content_len > 256) {
      httpd_resp_send_err(req, HTTPD_400_BAD_REQUEST, "Invalid test temperature");
      return ESP_FAIL;
    }
    std::string body(req->content_len, '\0');
    size_t received = 0;
    while (received < body.size()) {
      int n = httpd_req_recv(req, body.data() + received, body.size() - received);
      if (n <= 0) {
        httpd_resp_send_err(req, HTTPD_400_BAD_REQUEST, "Request body incomplete");
        return ESP_FAIL;
      }
      received += n;
    }
    JsonDocument input;
    if (deserializeJson(input, body)) {
      httpd_resp_send_err(req, HTTPD_400_BAD_REQUEST, "Invalid JSON");
      return ESP_FAIL;
    }
    const float temperature = input["temperature"] | NAN;
    if (!std::isfinite(temperature) || temperature < 20.0f || temperature > 100.0f) {
      httpd_resp_send_err(req, HTTPD_400_BAD_REQUEST, "Temperature out of range");
      return ESP_FAIL;
    }
    if (!self->mutex_ || xSemaphoreTake(self->mutex_, pdMS_TO_TICKS(100)) != pdTRUE) {
      httpd_resp_set_status(req, "503 Service Unavailable");
      httpd_resp_sendstr(req, "Controller busy");
      return ESP_FAIL;
    }
    self->virtual_test_temp_ = temperature;
    xSemaphoreGive(self->mutex_);
    httpd_resp_set_type(req, "application/json");
    httpd_resp_sendstr(req, "{\"saved\":true}");
    return ESP_OK;
  }

  static esp_err_t configGetHandler_(httpd_req_t *req) {
    cors_(req);
    FanController *self = static_cast<FanController *>(req->user_ctx);
    if (!self->mutex_ || xSemaphoreTake(self->mutex_, pdMS_TO_TICKS(100)) != pdTRUE) {
      httpd_resp_set_status(req, "503 Service Unavailable");
      httpd_resp_sendstr(req, "Controller busy");
      return ESP_FAIL;
    }
    std::string output;
    serializeJson(self->config_, output);
    xSemaphoreGive(self->mutex_);
    httpd_resp_set_type(req, "application/json");
    httpd_resp_send(req, output.c_str(), output.size());
    return ESP_OK;
  }

  static esp_err_t configPostHandler_(httpd_req_t *req) {
    cors_(req);
    FanController *self = static_cast<FanController *>(req->user_ctx);
    if (req->content_len <= 0 || req->content_len > 12000) {
      httpd_resp_send_err(req, HTTPD_400_BAD_REQUEST, "Invalid config size");
      return ESP_FAIL;
    }
    std::string body(req->content_len, '\0');
    size_t received = 0;
    while (received < body.size()) {
      int n = httpd_req_recv(req, body.data() + received, body.size() - received);
      if (n <= 0) {
        httpd_resp_send_err(req, HTTPD_400_BAD_REQUEST, "Request body incomplete");
        return ESP_FAIL;
      }
      received += n;
    }
    JsonDocument candidate;
    if (deserializeJson(candidate, body) || (candidate["usb_timeout_s"] | 15) < 5 ||
        (candidate["usb_timeout_s"] | 15) > 300 || !candidate["fans"].is<JsonArray>() ||
        candidate["fans"].as<JsonArray>().size() != FAN_COUNT) {
      httpd_resp_send_err(req, HTTPD_400_BAD_REQUEST, "Invalid configuration");
      return ESP_FAIL;
    }
    for (JsonObject fan : candidate["fans"].as<JsonArray>()) {
      if (!fan["curve"].is<JsonArray>() || fan["curve"].as<JsonArray>().size() < 2 ||
          fan["curve"].as<JsonArray>().size() > 12 || !fan["sources"].is<JsonArray>()) {
        httpd_resp_send_err(req, HTTPD_400_BAD_REQUEST, "Invalid fan curve or sources");
        return ESP_FAIL;
      }
      float previous_temp = -INFINITY;
      JsonArray curve = fan["curve"].as<JsonArray>();
      for (JsonObject point : curve) {
        float t = point["temp"] | NAN;
        int p = point["pwm"] | -1;
        if (!std::isfinite(t) || t < -20 || t > 150 || t <= previous_temp || p < 0 || p > 100) {
          httpd_resp_send_err(req, HTTPD_400_BAD_REQUEST, "Curve temperatures must be strictly increasing and values in range");
          return ESP_FAIL;
        }
        previous_temp = t;
      }
      if ((fan["min_pwm"] | 0) > (fan["max_pwm"] | 100)) {
        httpd_resp_send_err(req, HTTPD_400_BAD_REQUEST, "Minimum PWM exceeds maximum PWM");
        return ESP_FAIL;
      }
      for (const char *key : {"min_pwm", "max_pwm", "failsafe_pwm", "manual_pwm", "kick_pwm", "kick_s", "ppr"}) {
        int value = fan[key] | -1;
        int upper = strcmp(key, "ppr") == 0 ? 8 : (strcmp(key, "kick_s") == 0 ? 10 : 100);
        int lower = strcmp(key, "ppr") == 0 ? 1 : 0;
        if (value < lower || value > upper) {
          httpd_resp_send_err(req, HTTPD_400_BAD_REQUEST, "Fan setting out of range");
          return ESP_FAIL;
        }
      }
    }
    if (!self->mutex_ || xSemaphoreTake(self->mutex_, pdMS_TO_TICKS(500)) != pdTRUE) {
      httpd_resp_set_status(req, "503 Service Unavailable");
      httpd_resp_sendstr(req, "Controller busy");
      return ESP_FAIL;
    }
    // Persist and commit the candidate before replacing the live configuration.
    // This prevents reporting success (or changing runtime settings) on NVS failure.
    const esp_err_t save_err = self->saveConfig_(candidate.as<JsonVariantConst>());
    if (save_err != ESP_OK) {
      xSemaphoreGive(self->mutex_);
      httpd_resp_set_status(req, "500 Internal Server Error");
      httpd_resp_set_type(req, "application/json");
      char error_body[128];
      snprintf(error_body, sizeof(error_body), "{\"saved\":false,\"error\":\"NVS: %s\"}", esp_err_to_name(save_err));
      httpd_resp_sendstr(req, error_body);
      return ESP_FAIL;
    }

    for (int i = 0; i < FAN_COUNT; ++i) {
      const bool was_enabled = self->fanConfig_(i)["enabled"] | (i < 2);
      const bool will_enable = candidate["fans"][i]["enabled"] | (i < 2);
      if (!was_enabled && will_enable) {
        self->kick_until_[i] = millis() + (uint32_t)(candidate["fans"][i]["kick_s"] | 2) * 1000UL;
      } else if (!will_enable) {
        self->kick_until_[i] = 0;
      }
    }
    self->config_.clear();
    self->config_.set(candidate.as<JsonVariantConst>());
    self->normalizeConfig_();
    for (int i = 0; i < FAN_COUNT; ++i) {
      if (!(self->fanConfig_(i)["enabled"] | (i < 2))) {
        self->setPwm_(i, 0);
        self->current_temp_[i] = NAN;
        self->failsafe_[i] = false;
      }
    }
    xSemaphoreGive(self->mutex_);
    httpd_resp_set_type(req, "application/json");
    httpd_resp_sendstr(req, "{\"saved\":true}");
    return ESP_OK;
  }

  void startHttp_() {
    httpd_config_t cfg = HTTPD_DEFAULT_CONFIG();
    cfg.server_port = 8788;
    cfg.ctrl_port = 32769;
    cfg.stack_size = 8192;
    if (httpd_start(&http_, &cfg) != ESP_OK) {
      ESP_LOGE(TAG, "Could not start settings API");
      return;
    }
    registerUri_("/api/state", HTTP_GET, stateHandler_);
    registerUri_("/api/state", HTTP_OPTIONS, optionsHandler_);
    registerUri_("/api/test-temperature", HTTP_POST, testTemperaturePostHandler_);
    registerUri_("/api/test-temperature", HTTP_OPTIONS, optionsHandler_);
    registerUri_("/api/config", HTTP_GET, configGetHandler_);
    registerUri_("/api/config", HTTP_POST, configPostHandler_);
    registerUri_("/api/config", HTTP_OPTIONS, optionsHandler_);
  }

  void registerUri_(const char *uri, httpd_method_t method, esp_err_t (*handler)(httpd_req_t *)) {
    httpd_uri_t route = {};
    route.uri = uri;
    route.method = method;
    route.handler = handler;
    route.user_ctx = this;
    httpd_register_uri_handler(http_, &route);
  }
};

}  // namespace fan_controller
}  // namespace esphome
