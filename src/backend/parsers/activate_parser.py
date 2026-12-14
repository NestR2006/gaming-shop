from . import hyperxParser
from . import razerParser
from . import logitechParser
from . import corsairParser

def activate_parser():
    hyperxParser.start_function()
    razerParser.start_function()
    logitechParser.start_function()
    corsairParser.start_function()