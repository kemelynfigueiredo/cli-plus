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
import {
  FaCalendarAlt,
  FaUser,
  FaSignOutAlt,
  FaChartLine,
} from "react-icons/fa";
import { useNavigate, useLocation } from "react-router-dom";
import colors from "../../theme/colors";
import logo from "../../assets/img/logo.png";

export default function Sidebar({ isMinimized = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;

  return (
    <VStack
      w={isMinimized ? "90px" : "300px"}
      h="100vh"
      p={isMinimized ? 3 : 5}
      align="stretch"
      bg={colors.sidebar}
      borderRight="1px solid"
      borderColor="gray.200"
      spacing={isMinimized ? 4 : 6}
      transition="all 0.3s ease"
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
              onClick={() => navigate("/")}
            >
              Sair
            </Button>
          </VStack>
        </Box>
      )}

      <VStack spacing={3} align="stretch" flex={1}>
        {/* 'Meu Painel' foi removido conforme solicitado */}

        <Button
          leftIcon={<Icon as={FaUser} />}
          justifyContent={isMinimized ? "center" : "flex-start"}
          onClick={() => navigate("/pacientes")}
          variant={isMinimized ? "ghost" : "outline"}
          borderColor={colors.primary}
          bg={isMinimized ? "transparent" : currentPath === "/pacientes" ? colors.primary : "white"}
          color={currentPath === "/pacientes" ? "white" : colors.primary}
          _hover={{ bg: currentPath === "/pacientes" ? colors.secondary : "blue.50" }}
          borderRadius="3xl"
          px={isMinimized ? 0 : 6}
          py={isMinimized ? 4 : 5}
          size="lg"
          isIconOnly={isMinimized}
        >
          {!isMinimized && "Pacientes"}
        </Button>

        <Button
          leftIcon={<Icon as={FaCalendarAlt} />}
          justifyContent={isMinimized ? "center" : "flex-start"}
          onClick={() => navigate("/consultas-agendadas")}
          variant={isMinimized ? "ghost" : "outline"}
          borderColor={colors.primary}
          bg={isMinimized ? "transparent" : currentPath === "/consultas-agendadas" ? colors.primary : "white"}
          color={currentPath === "/consultas-agendadas" ? "white" : colors.primary}
          _hover={{ bg: currentPath === "/consultas-agendadas" ? colors.secondary : "blue.50" }}
          borderRadius="3xl"
          px={isMinimized ? 0 : 6}
          py={isMinimized ? 4 : 5}
          size="lg"
          isIconOnly={isMinimized}
        >
          {!isMinimized && "Consultas Agendadas"}
        </Button>
      </VStack>
    </VStack>
  );
}
