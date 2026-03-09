# Reset Sandbox

## Overview
This command resets the sandbox app to a clean state by removing all existing files and recreating the default route.

## Workflow

### Step 1: Remove All Sandbox Contents
- Run `rm -rf` on all files **and directories** inside `src/apps/(s-t)/sandbox/` (use a shell command to ensure empty directories are also removed)
- Do **not** delete the `sandbox/` directory itself

### Step 2: Recreate Default Route
- Create `src/apps/(s-t)/sandbox/routes/index.tsx` with the following content:

```tsx
import React, { FC } from "react";
import { View, Text } from "react-native";

export const Sandbox: FC = () => {
  return (
    <View className="flex-1 bg-background justify-center items-center">
      <Text className="text-brand text-4xl font-sans-semibold">Sandbox</Text>
    </View>
  );
};
```

## Important Notes
- Do not prompt for confirmation — execute immediately
- Ensure `routes/index.tsx` is the only file that exists after the reset
- Do not modify any files outside of `src/apps/(s-t)/sandbox/`
