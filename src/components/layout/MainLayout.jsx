import { Flex, Box } from "@chakra-ui/react";
import { useState } from "react";
import colors from "../../theme/colors";
import Sidebar from "../../components/layout/Sidebar";

export default function MainLayout({ children }) {
  // Salva o estado no localStorage para manter a sidebar minimizada ao trocar de página
  const [isMinimized, setIsMinimized] = useState(() => {
    return localStorage.getItem("sidebar_minimized") === "true";
  });

  const handleToggle = () => {
    setIsMinimized((prev) => {
      const newState = !prev;
      localStorage.setItem("sidebar_minimized", newState.toString());
      return newState;
    });
  };

  return (
    <Flex bg={colors.background} minH="100vh">
      <Sidebar isMinimized={isMinimized} onToggle={handleToggle} />

      <Box flex={1} p={8} bg={colors.background} minH="100vh">
        {children}
      </Box>
    </Flex>
  );
}