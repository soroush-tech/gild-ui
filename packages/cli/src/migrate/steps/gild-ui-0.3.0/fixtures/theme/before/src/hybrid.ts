import { defineTheme } from "@gild-ui/react-hybrid/engine";
import { lightTheme } from "@gild-ui/core/theme";

export const kiosk = defineTheme({ ...lightTheme, radii: { ...lightTheme.radii, md: "12px" } });
