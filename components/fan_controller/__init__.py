import esphome.codegen as cg
import esphome.config_validation as cv
from esphome.const import CONF_ID

DEPENDENCIES = ["esp32"]

fan_controller_ns = cg.esphome_ns.namespace("fan_controller")
FanController = fan_controller_ns.class_("FanController", cg.Component)

CONFIG_SCHEMA = cv.Schema({cv.GenerateID(): cv.declare_id(FanController)}).extend(cv.COMPONENT_SCHEMA)

async def to_code(config):
    cg.add_global(cg.RawStatement('#include "esphome/components/fan_controller/fan_controller_impl.h"'))
    var = cg.new_Pvariable(config[CONF_ID])
    await cg.register_component(var, config)
