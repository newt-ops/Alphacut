import { baseEslintConfig } from "@alphacut/config/eslint.base.mjs";
import nextVitals from "eslint-config-next/core-web-vitals";

export default [...nextVitals, ...baseEslintConfig];
