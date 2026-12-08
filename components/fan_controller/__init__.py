import esphome.codegen as cg
import esphome.config_validation as cv
from esphome.components.esp32 import include_builtin_idf_component
from esphome.const import CONF_ID

DEPENDENCIES = ["esp32"]

fan_controller_ns = cg.esphome_ns.namespace("fan_controller")
FanController = fan_controller_ns.class_("FanController", cg.Component)

CONFIG_SCHEMA = cv.Schema({cv.GenerateID(): cv.declare_id(FanController)}).extend(cv.COMPONENT_SCHEMA)

async def to_code(config):
    # ESPHome excludes unused IDF drivers by default; this component uses LEDC and GPIO directly.
    include_builtin_idf_component("esp_driver_ledc")
    include_builtin_idf_component("esp_driver_gpio")
    include_builtin_idf_component("esp_http_server")
    include_builtin_idf_component("nvs_flash")
    cg.add_global(cg.RawStatement('#include "esphome/components/fan_controller/fan_controller_impl_20261208.h"'))
    var = cg.new_Pvariable(config[CONF_ID])
    await cg.register_component(var, config)
