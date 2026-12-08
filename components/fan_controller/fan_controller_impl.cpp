#include "fan_controller_impl_20261208.h"

namespace esphome {
namespace fan_controller {
volatile uint32_t FanController::pulse_count_[FanController::FAN_COUNT] = {0, 0, 0, 0};

void IRAM_ATTR FanController::tachIsr_(void *arg) {
  const int index = (int)(intptr_t)arg;
  if (index >= 0 && index < FAN_COUNT) ++pulse_count_[index];
}
}  // namespace fan_controller
}  // namespace esphome
