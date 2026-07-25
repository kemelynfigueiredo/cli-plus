import { Flex, Box } from "@chakra-ui/react";
import { useState } from "react";
import colors from "../../theme/colors";

import Sidebar from "./Sidebar";
import SidebarToggle from "./SidebarToggle";

export default function MainLayout({
  children
}) {
  const [isMinimized, setIsMinimized] = useState(false);

  return (
    <Flex bg={colors.background} minH="100vh">

      <Sidebar isMinimized={isMinimized} />

      <Box flex={1}>

        <Box display="flex" justifyContent="flex-start" px={8} pt={4}>
          <SidebarToggle
            isMinimized={isMinimized}
            onToggle={() => setIsMinimized((value) => !value)}
          />
        </Box>

        <Box p={8} pt={0} bg={colors.background} minH="100vh">
          {children}
        </Box>

      </Box>

    </Flex>
  );
}