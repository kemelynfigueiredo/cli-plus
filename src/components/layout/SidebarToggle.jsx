import {
  IconButton,
  Tooltip,
} from "@chakra-ui/react";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";
import colors from "../../theme/colors";

export default function SidebarToggle({ isMinimized, onToggle }) {
  return (
    <Tooltip label={isMinimized ? "Expandir sidebar" : "Recolher sidebar"} placement="right">
      <IconButton
        aria-label={isMinimized ? "Expandir sidebar" : "Recolher sidebar"}
        icon={<FaArrowLeft />}
        size="lg"
        variant="solid"
        bg={colors.primary}
        color="white"
        _hover={{ bg: colors.secondary }}
        onClick={onToggle}
        transform={isMinimized ? "rotate(180deg)" : "none"}
      />
    </Tooltip>
  );
}
