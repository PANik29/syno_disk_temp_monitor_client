#include "fan_controller.h"

namespace esphome {
namespace fan_controller {
volatile uint32_t FanController::pulse_count_[FanController::FAN_COUNT] = {0, 0, 0, 0};
}  // namespace fan_controller
}  // namespace esphome
