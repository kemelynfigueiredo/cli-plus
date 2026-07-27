import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Heading,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Button,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  useDisclosure,
  HStack,
  Input,
  InputGroup,
  InputLeftElement,
  Spinner,
  Text,
  useToast,
} from "@chakra-ui/react";
import { ArrowBackIcon, CalendarIcon, SearchIcon } from "@chakra-ui/icons";
import MainLayout from "../../components/layout/MainLayout";
import colors from "../../theme/colors";
import AgendamentoFormModal from "./AgendamentoFormModal";
import usePacientes from "../../hooks/usePacientes";

export default function PacienteList() {
  // 1. TODOS OS HOOKS DECLARADOS NO TOPO (SEM IFs NO MEIO)
  const navigate = useNavigate();
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();

  const [pacienteSelecionado, setPacienteSelecionado] = useState(null);
  const [busca, setBusca] = useState("");

  const { pacientes, loading, error } = usePacientes();

  // 2. Efeito para notificações de erro
  useEffect(() => {
    if (error) {
      toast({
        title: "Erro ao carregar lista",
        description: error,
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  }, [error, toast]);

  // 3. Otimização da busca com useMemo
  const pacientesFiltrados = useMemo(() => {
    const termo = busca.toLowerCase().trim();
    if (!termo) return pacientes || [];

    return (pacientes || []).filter(
      (p) =>
        (p.nome_completo || "").toLowerCase().includes(termo) ||
        (p.cpf || "").replace(/\D/g, "").includes(termo.replace(/\D/g, ""))
    );
  }, [pacientes, busca]);

  // Handler do Modal
  const handleAbrirAgendamento = (paciente) => {
    setPacienteSelecionado(paciente);
    onOpen();
  };

  const handleFecharAgendamento = () => {
    setPacienteSelecionado(null);
    onClose();
  };

  return (
    <MainLayout>
      <Box p={6}>
        {/* Cabeçalho */}
        <HStack spacing={4} mb={6}>
          <Button
            bg={colors.primary}
            color="white"
            _hover={{ bg: colors.secondary }}
            leftIcon={<ArrowBackIcon />}
            onClick={() => navigate(-1)}
          >
            Voltar
          </Button>
          <Heading size="lg" color={colors.primary}>
            Pacientes Cadastrados
          </Heading>
        </HStack>

        {/* Campo de Busca */}
        <Box maxW="400px" mb={6}>
          <InputGroup>
            <InputLeftElement pointerEvents="none">
              <SearchIcon color="gray.400" />
            </InputLeftElement>
            <Input
              placeholder="Buscar por nome ou CPF..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              bg="white"
              borderRadius="lg"
            />
          </InputGroup>
        </Box>

        {/* Tabela de Pacientes */}
        <Box bg="white" borderRadius="15px" boxShadow="lg" overflow="hidden">
          <Table variant="simple">
            <Thead bg="gray.50">
              <Tr>
                <Th>Nome Completo</Th>
                <Th>CPF</Th>
                <Th>Telefone</Th>
                <Th>E-mail</Th>
                <Th textAlign="center">Ação</Th>
              </Tr>
            </Thead>
            <Tbody>
              {loading ? (
                <Tr>
                  <Td colSpan={5} textAlign="center" py={8}>
                    <HStack justify="center" spacing={3}>
                      <Spinner color={colors.primary} size="sm" />
                      <Text color="gray.600">Carregando pacientes...</Text>
                    </HStack>
                  </Td>
                </Tr>
              ) : error ? (
                <Tr>
                  <Td colSpan={5} textAlign="center" py={8} color="red.500">
                    Erro ao carregar dados dos pacientes.
                  </Td>
                </Tr>
              ) : pacientesFiltrados.length === 0 ? (
                <Tr>
                  <Td colSpan={5} textAlign="center" py={8} color="gray.500">
                    Nenhum paciente encontrado.
                  </Td>
                </Tr>
              ) : (
                pacientesFiltrados.map((paciente) => (
                  <Tr key={paciente.id || paciente.cpf} _hover={{ bg: "gray.50" }}>
                    <Td fontWeight="bold" color="gray.700">
                      {paciente.nome_completo || "-"}
                    </Td>
                    <Td>{paciente.cpf || "-"}</Td>
                    <Td>{paciente.telefone || "-"}</Td>
                    <Td>{paciente.email || "-"}</Td>
                    <Td textAlign="center">
                      <Button
                        size="sm"
                        colorScheme="blue"
                        leftIcon={<CalendarIcon />}
                        onClick={() => handleAbrirAgendamento(paciente)}
                      >
                        Criar Agendamento
                      </Button>
                    </Td>
                  </Tr>
                ))
              )}
            </Tbody>
          </Table>
        </Box>

        {/* Modal com formulário de agendamento */}
        <Modal isOpen={isOpen} onClose={handleFecharAgendamento} size="4xl" scrollBehavior="inside">
          <ModalOverlay />
          <ModalContent borderRadius="15px">
            <ModalHeader color={colors.primary}>
              Agendar Consulta {pacienteSelecionado?.nome_completo ? `para ${pacienteSelecionado.nome_completo}` : ""}
            </ModalHeader>
            <ModalCloseButton />
            <ModalBody pb={6}>
              <AgendamentoFormModal
                pacienteInicial={pacienteSelecionado}
                onSuccess={handleFecharAgendamento}
              />
            </ModalBody>
          </ModalContent>
        </Modal>
      </Box>
    </MainLayout>
  );
}