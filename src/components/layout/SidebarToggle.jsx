import { IconButton, Tooltip } from "@chakra-ui/react";
import { FaArrowLeft } from "react-icons/fa";
import colors from "../../theme/colors";

export default function SidebarToggle({ isMinimized, onToggle }) {
  return (
    <Tooltip
      label={isMinimized ? "Expandir sidebar" : "Recolher sidebar"}
      placement="right"
    >
      <IconButton
        aria-label={isMinimized ? "Expandir sidebar" : "Recolher sidebar"}
        icon={<FaArrowLeft />}
        size="xs"
        isRound
        bg={colors.primary}
        color="white"
        boxShadow="md"
        _hover={{ bg: colors.secondary, color: "white" }}
        _active={{ bg: colors.secondary }}
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        transform={isMinimized ? "rotate(180deg)" : "none"}
        transition="transform 0.2s ease, background-color 0.2s ease"
        zIndex={11}
      />
    </Tooltip>
  );
}