import type { Strings } from "../types";
import { helpText } from "./help";
import { interfaceText } from "./interface";
import { namesText } from "./names";

export const strings: Strings = { ...interfaceText, help: helpText, names: namesText };
