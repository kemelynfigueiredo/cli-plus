import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Heading,
  Text,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Badge,
  Spinner,
  HStack,
  Input,
  InputGroup,
  InputLeftElement,
  SimpleGrid,
  VStack,
  useToast,
  Flex,
  Button,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  ModalFooter,
  Divider,
  Stack,
  useDisclosure,
} from "@chakra-ui/react";
import { SearchIcon } from "@chakra-ui/icons";
import MainLayout from "../../components/layout/MainLayout";
import colors from "../../theme/colors";
import useConsultas from "../../hooks/useConsultas";

// Formatadores auxiliares
const formatarData = (dataIso) => {
  if (!dataIso) return "-";
  try {
    const date = new Date(dataIso);
    return new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(date);
  } catch {
    return dataIso;
  }
};

const formatarMoeda = (valor) => {
  const num = Number(valor);
  if (isNaN(num)) return "R$ 0,00";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(num);
};

export default function ConsultasAgendadas() {
  const { consultas, loading, error } = useConsultas();
  const [busca, setBusca] = useState("");
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedConsulta, setSelectedConsulta] = useState(null);
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (error) {
      toast({
        title: "Erro",
        description: error,
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  }, [error, toast]);

  // Filtro otimizado com useMemo
  const consultasFiltradas = useMemo(() => {
    const termo = busca.toLowerCase().trim();
    if (!termo) return consultas || [];

    return (consultas || []).filter((item) => {
      const paciente = (item.pacientes?.nome_completo || item.nome_paciente || "").toLowerCase();
      const cpf = (item.pacientes?.cpf || "").toLowerCase();
      const especialidade = (item.especialidade || "").toLowerCase();
      return paciente.includes(termo) || cpf.includes(termo) || especialidade.includes(termo);
    });
  }, [consultas, busca]);

  const totalConsultas = (consultas || []).length;
  const totalValor = (consultas || []).reduce(
    (acc, item) => acc + (Number(item.valor) || 0),
    0
  );

  const handleOpenModal = (consulta) => {
    setSelectedConsulta(consulta);
    onOpen();
  };

  const handleCloseModal = () => {
    setSelectedConsulta(null);
    onClose();
  };

  return (
    <MainLayout>
      <Box>
        <HStack justify="space-between" mb={2} flexWrap="wrap" gap={3}>
          <Box>
            <Heading color={colors.primary}>Consultas Agendadas</Heading>
            <Text mt={1} color="gray.600">
              Detalhes das consultas agendadas no painel do usuário.
            </Text>
          </Box>
          <Button
            bg={colors.primary}
            color="white"
            _hover={{ bg: colors.secondary }}
            onClick={() => navigate("/agendamento")}
          >
            Novo Agendamento
          </Button>
        </HStack>

        <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4} mb={6}>
          <Box bg="white" p={5} borderRadius="15px" boxShadow="sm">
            <Text fontSize="sm" color="gray.500">Total de consultas</Text>
            <Heading size="lg" color={colors.primary}>{totalConsultas}</Heading>
          </Box>
          <Box bg="white" p={5} borderRadius="15px" boxShadow="sm">
            <Text fontSize="sm" color="gray.500">Valor total</Text>
            <Heading size="lg" color={colors.primary}>{formatarMoeda(totalValor)}</Heading>
          </Box>
          <Box bg="white" p={5} borderRadius="15px" boxShadow="sm">
            <Text fontSize="sm" color="gray.500">Status</Text>
            <Heading size="lg" color={colors.primary}>Agendadas</Heading>
          </Box>
        </SimpleGrid>

        <Box bg="white" p={6} borderRadius="15px" boxShadow="lg" overflowX="auto">
          <Flex justify="space-between" align="center" mb={4} direction={{ base: "column", md: "row" }} gap={3}>
            <Text fontWeight="bold" color={colors.primary}>Consultas cadastradas</Text>
            <InputGroup maxW="320px">
              <InputLeftElement pointerEvents="none">
                <SearchIcon color="gray.400" />
              </InputLeftElement>
              <Input
                placeholder="Buscar por paciente, CPF ou especialidade"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
            </InputGroup>
          </Flex>

          {loading ? (
            <HStack spacing={3} justify="center" py={10}>
              <Spinner color={colors.primary} />
              <Text>Carregando consultas...</Text>
            </HStack>
          ) : consultasFiltradas.length === 0 ? (
            <Text color="gray.500" textAlign="center" py={10}>
              Nenhuma consulta encontrada para a busca.
            </Text>
          ) : (
            <Table variant="simple" size="sm">
              <Thead bg="gray.50">
                <Tr>
                  <Th>Paciente</Th>
                  <Th>CPF</Th>
                  <Th>Data da Consulta</Th>
                  <Th>Especialidade</Th>
                  <Th>Status</Th>
                  <Th>Valor</Th>
                  <Th>Ações</Th>
                </Tr>
              </Thead>
              <Tbody>
                {consultasFiltradas.map((item) => (
                  <Tr key={item.id} _hover={{ bg: "gray.50" }}>
                    <Td>
                      <VStack align="start" spacing={0}>
                        <Text fontWeight="bold" color="gray.800">
                          {item.pacientes?.nome_completo || item.nome_paciente || "-"}
                        </Text>
                        <Text fontSize="sm" color="gray.500">
                          {item.pacientes?.telefone || "-"}
                        </Text>
                      </VStack>
                    </Td>
                    <Td>{item.pacientes?.cpf || "-"}</Td>
                    <Td>{formatarData(item.data_consulta)}</Td>
                    <Td>{item.especialidade || "-"}</Td>
                    <Td>
                      <Badge colorScheme={item.status === "cancelada" ? "red" : "green"}>
                        {item.status || "agendada"}
                      </Badge>
                    </Td>
                    <Td>{formatarMoeda(item.valor)}</Td>
                    <Td>
                      <Button size="sm" onClick={() => handleOpenModal(item)}>
                        Ver
                      </Button>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          )}
        </Box>

        {/* Modal de detalhes */}
        <Modal isOpen={isOpen} onClose={handleCloseModal} size="xl">
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>Detalhes da Consulta</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              {selectedConsulta ? (
                <Stack spacing={3}>
                  <Box>
                    <Text fontSize="sm" color="gray.500">Paciente</Text>
                    <Text fontWeight="bold">{selectedConsulta.pacientes?.nome_completo || selectedConsulta.nome_paciente || "-"}</Text>
                    <Text fontSize="sm">CPF: {selectedConsulta.pacientes?.cpf || "-"}</Text>
                    <Text fontSize="sm">Telefone: {selectedConsulta.pacientes?.telefone || "-"}</Text>
                    <Text fontSize="sm">Email: {selectedConsulta.pacientes?.email || "-"}</Text>
                  </Box>
                  <Divider />
                  <Box>
                    <Text fontSize="sm" color="gray.500">Agendamento</Text>
                    <Text fontWeight="bold">{formatarData(selectedConsulta.data_consulta)}</Text>
                    <Text>Especialidade: {selectedConsulta.especialidade || "-"}</Text>
                    <Text>Valor: {formatarMoeda(selectedConsulta.valor)}</Text>
                    <Text>Status: {selectedConsulta.status || "-"}</Text>
                  </Box>
                  <Divider />
                  <Box>
                    <Text fontSize="sm" color="gray.500">Motivo</Text>
                    <Text>{selectedConsulta.motivo || "-"}</Text>
                  </Box>
                  <Box>
                    <Text fontSize="sm" color="gray.500">Observações</Text>
                    <Text>{selectedConsulta.observacoes || "-"}</Text>
                  </Box>
                  <Divider />
                  <Box>
                    <Text fontSize="sm" color="gray.500">Operador</Text>
                    <Text>
                      {selectedConsulta.usuarios?.nome ||
                        (Array.isArray(selectedConsulta.usuarios) && selectedConsulta.usuarios[0]?.nome) ||
                        "-"}
                    </Text>
                  </Box>
                </Stack>
              ) : (
                <Text>Carregando...</Text>
              )}
            </ModalBody>
            <ModalFooter>
              <Button variant="ghost" mr={3} onClick={handleCloseModal}>
                Fechar
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      </Box>
    </MainLayout>
  );
}