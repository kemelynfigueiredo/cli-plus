import React, { useState } from "react";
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
  InputLeftElement
} from "@chakra-ui/react";
import { ArrowBackIcon, CalendarIcon, SearchIcon } from "@chakra-ui/icons";
import MainLayout from "../../components/layout/MainLayout";
import colors from "../../theme/colors";
import AgendamentoFormModal from "./AgendamentoFormModal"; // Formulário adaptado abaixo
import usePacientes from "../../hooks/usePacientes";
import useAuth from "../../hooks/useAuth";

export default function PacienteList() {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [pacienteSelecionado, setPacienteSelecionado] = useState(null);
  const [busca, setBusca] = useState("");

  const { pacientes, loading, error, refresh } = usePacientes();
  const { user } = useAuth();

  const handleAbrirAgendamento = (paciente) => {
    setPacienteSelecionado(paciente);
    onOpen();
  };

  const pacientesFiltrados = (pacientes || []).filter(
    (p) =>
      (p.nome_completo || "").toLowerCase().includes(busca.toLowerCase()) ||
      (p.cpf || "").includes(busca)
  );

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
            onClick={() => window.history.back()}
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
                  <Td colSpan={5} textAlign="center">
                    Carregando...
                  </Td>
                </Tr>
              ) : error ? (
                <Tr>
                  <Td colSpan={5} textAlign="center">
                    Erro ao carregar pacientes
                  </Td>
                </Tr>
              ) : pacientesFiltrados.length === 0 ? (
                <Tr>
                  <Td colSpan={5} textAlign="center">
                    Nenhum paciente encontrado
                  </Td>
                </Tr>
              ) : (
                pacientesFiltrados.map((paciente) => (
                <Tr key={paciente.id} _hover={{ bg: "gray.50" }}>
                  <Td fontWeight="bold" color="gray.700">
                    {paciente.nome_completo}
                  </Td>
                  <Td>{paciente.cpf}</Td>
                  <Td>{paciente.telefone}</Td>
                  <Td>{paciente.email}</Td>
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

        {/* Modal contendo o seu formulário ajustado */}
        <Modal isOpen={isOpen} onClose={onClose} size="4xl" scrollBehavior="inside">
          <ModalOverlay />
          <ModalContent borderRadius="15px">
            <ModalHeader color={colors.primary}>
              Agendar Consulta para {pacienteSelecionado?.nome_completo}
            </ModalHeader>
            <ModalCloseButton />
            <ModalBody pb={6}>
              <AgendamentoFormModal 
                pacienteInicial={pacienteSelecionado} 
                onSuccess={onClose} 
              />
            </ModalBody>
          </ModalContent>
        </Modal>
      </Box>
    </MainLayout>
  );
}