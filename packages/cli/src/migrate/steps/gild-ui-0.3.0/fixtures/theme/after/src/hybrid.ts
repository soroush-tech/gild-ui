import { defineTheme } from "@gild-ui/react-hybrid/engine";
import { lightTheme } from "@gild-ui/core/theme";
import { px } from "@gild-ui/react-hybrid";

export const kiosk = defineTheme({ ...lightTheme, radii: { ...lightTheme.radii, md: px(12) } });
