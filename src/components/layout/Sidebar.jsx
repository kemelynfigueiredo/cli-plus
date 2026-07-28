import {
  VStack,
  HStack,
  Button,
  Image,
  Heading,
  Divider,
  Icon,
  Box,
  Avatar,
  Text,
} from "@chakra-ui/react";
import { FaCalendarAlt, FaUser, FaSignOutAlt } from "react-icons/fa";
import { useNavigate, useLocation } from "react-router-dom";
import colors from "../../theme/colors";
import logo from "../../assets/img/logo.png";
import SidebarToggle from "./SidebarToggle";

export default function Sidebar({ isMinimized = false, onToggle }) {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;

  const handleNavigate = (e, path) => {
    e.stopPropagation(); // Evita acionar cliques em elementos pai da sidebar
    navigate(path);
  };

  return (
    <Box position="relative">
      {/* Botão posicionado exatamente na linha divisória */}
      <Box position="absolute" top="32px" right="-12px" zIndex={10}>
        <SidebarToggle isMinimized={isMinimized} onToggle={onToggle} />
      </Box>

      <VStack
        w={isMinimized ? "90px" : "300px"}
        h="100vh"
        p={isMinimized ? 3 : 5}
        align="stretch"
        bg={colors.sidebar}
        borderRight="1px solid"
        borderColor="gray.200"
        spacing={isMinimized ? 4 : 6}
        transition="width 0.3s ease, padding 0.3s ease"
        overflow="hidden"
      >
        {!isMinimized ? (
          <HStack spacing={3} alignItems="center">
            <Image src={logo} alt="Logo" w="48px" h="48px" />
            <Heading size="md" color={colors.primary}>
              Clínica Saúde e Vida
            </Heading>
          </HStack>
        ) : (
          <Image src={logo} alt="Logo" w="40px" h="40px" mx="auto" />
        )}

        <Divider borderColor="gray.200" />

        {!isMinimized && (
          <Box bg="white" borderRadius="3xl" p={4} boxShadow="sm">
            <VStack spacing={4} align="stretch">
              <HStack spacing={4} align="center">
                <Avatar
                  size="xl"
                  name="Kemelyn Ramos"
                  src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
                  border="3px solid"
                  borderColor={colors.primary}
                />
                <Box>
                  <Text fontWeight="bold" fontSize="lg" color={colors.text}>
                    Kemelyn Ramos
                  </Text>
                  <Text fontSize="sm" color="gray.500">
                    Operadora
                  </Text>
                </Box>
              </HStack>

              <Button
                leftIcon={<Icon as={FaSignOutAlt} />}
                variant="outline"
                borderColor={colors.primary}
                color={colors.primary}
                _hover={{ bg: "blue.50" }}
                size="sm"
                borderRadius="full"
                onClick={(e) => handleNavigate(e, "/")}
              >
                Sair
              </Button>
            </VStack>
          </Box>
        )}

        <VStack spacing={3} align="stretch" flex={1}>
          {/* Botão Pacientes */}
          <Button
            justifyContent={isMinimized ? "center" : "flex-start"}
            onClick={(e) => handleNavigate(e, "/pacientes")}
            variant={isMinimized ? "ghost" : "outline"}
            borderColor={colors.primary}
            bg={
              currentPath === "/pacientes"
                ? colors.primary
                : isMinimized
                ? "transparent"
                : "white"
            }
            color={currentPath === "/pacientes" ? "white" : colors.primary}
            _hover={{
              bg:
                currentPath === "/pacientes"
                  ? colors.secondary
                  : "blue.50",
            }}
            borderRadius="3xl"
            px={isMinimized ? 0 : 6}
            py={isMinimized ? 4 : 5}
            size="lg"
          >
            <Icon as={FaUser} mr={isMinimized ? 0 : 2} />
            {!isMinimized && "Pacientes"}
          </Button>

          {/* Botão Consultas Agendadas */}
          <Button
            justifyContent={isMinimized ? "center" : "flex-start"}
            onClick={(e) => handleNavigate(e, "/consultas-agendadas")}
            variant={isMinimized ? "ghost" : "outline"}
            borderColor={colors.primary}
            bg={
              currentPath === "/consultas-agendadas"
                ? colors.primary
                : isMinimized
                ? "transparent"
                : "white"
            }
            color={
              currentPath === "/consultas-agendadas" ? "white" : colors.primary
            }
            _hover={{
              bg:
                currentPath === "/consultas-agendadas"
                  ? colors.secondary
                  : "blue.50",
            }}
            borderRadius="3xl"
            px={isMinimized ? 0 : 6}
            py={isMinimized ? 4 : 5}
            size="lg"
          >
            <Icon as={FaCalendarAlt} mr={isMinimized ? 0 : 2} />
            {!isMinimized && "Consultas Agendadas"}
          </Button>
        </VStack>
      </VStack>
    </Box>
  );
}