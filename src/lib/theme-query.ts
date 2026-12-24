import { queryOptions } from "@tanstack/react-query";

import { getTheme } from "./theme.functions";

export const themeQuery = queryOptions({ queryKey: ["theme"], queryFn: () => getTheme() });
