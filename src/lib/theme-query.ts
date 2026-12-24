import { queryOptions } from "@tanstack/react-query";

import { getSettings } from "./theme.functions";

export const settingsQuery = queryOptions({ queryKey: ["settings"], queryFn: () => getSettings() });
