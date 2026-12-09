#include "fan_controller.h"

namespace esphome {
namespace fan_controller {
volatile uint32_t FanController::pulse_count_[FanController::FAN_COUNT] = {0, 0, 0, 0};
volatile uint32_t FanController::last_tach_pulse_us_[FanController::FAN_COUNT] = {0, 0, 0, 0};

void IRAM_ATTR FanController::tachIsr_(void *arg) {
  const int index = (int)(intptr_t)arg;
  if (index < 0 || index >= FAN_COUNT) return;

  // esp_timer_get_time() is a fast, ISR-safe monotonic timestamp source.
  // Unsigned subtraction keeps the interval check safe across 32-bit wrap.
  const uint32_t now_us = (uint32_t) esp_timer_get_time();
  const uint32_t last_us = last_tach_pulse_us_[index];
  if (last_us == 0 || (uint32_t)(now_us - last_us) >= TACH_MIN_INTERVAL_US) {
    last_tach_pulse_us_[index] = now_us;
    ++pulse_count_[index];
  }
}
}  // namespace fan_controller
}  // namespace esphome
