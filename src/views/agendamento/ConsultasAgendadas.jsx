import { useEffect, useState } from "react";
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
  useDisclosure
} from "@chakra-ui/react";
import { SearchIcon } from "@chakra-ui/icons";
import MainLayout from "../../components/layout/MainLayout";
import colors from "../../theme/colors";
import useConsultas from "../../hooks/useConsultas";
import useAuth from "../../hooks/useAuth";

export default function ConsultasAgendadas() {
  const { consultas, loading, error, refresh } = useConsultas();
  const { user } = useAuth();
  const [busca, setBusca] = useState("");
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedConsulta, setSelectedConsulta] = useState(null);
  const toast = useToast();

  useEffect(() => {
    if (error) {
      toast({
        title: "Erro",
        description: error.message || "Erro ao carregar consultas",
        status: "error",
        duration: 3000,
        isClosable: true
      });
    }
  }, [error, toast]);

  const consultasFiltradas = (consultas || []).filter((item) => {
    const termo = busca.toLowerCase();
    const paciente = (item.pacientes?.nome_completo || "").toLowerCase();
    const cpf = (item.pacientes?.cpf || "").toLowerCase();
    const especialidade = (item.especialidade || "").toLowerCase();
    return paciente.includes(termo) || cpf.includes(termo) || especialidade.includes(termo);
  });

  const totalConsultas = (consultas || []).length;
  const totalValor = (consultas || []).reduce((acc, item) => acc + (Number(item.valor) || 0), 0);

  return (
    <MainLayout>
      <Box>
        <HStack justify="space-between" mb={2} flexWrap="wrap" gap={3}>
          <Box>
            <Heading color={colors.primary}>
              Consultas Agendadas
            </Heading>
            <Text mt={1} color="gray.600">
              Detalhes das consultas agendadas no painel do usuário.
            </Text>
          </Box>
          <Button
            bg={colors.primary}
            color="white"
            _hover={{ bg: colors.secondary }}
            onClick={() => window.location.href = "/agendamento"}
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
            <Heading size="lg" color={colors.primary}>R$ {totalValor.toFixed(2)}</Heading>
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
                        <Td>{item.data_consulta || "-"}</Td>
                        <Td>{item.especialidade || "-"}</Td>
                        <Td>
                          <Badge colorScheme="green">{item.status || "agendada"}</Badge>
                        </Td>
                        <Td>
                          {item.valor ? `R$ ${Number(item.valor).toFixed(2)}` : "-"}
                        </Td>
                        <Td>
                          <Button size="sm" onClick={() => { setSelectedConsulta(item); onOpen(); }}>
                            Ver
                          </Button>
                        </Td>
                      </Tr>
                    ))}
              </Tbody>
            </Table>
          )}
        </Box>
            {/* Modal de detalhes da consulta */}
            <Modal isOpen={isOpen} onClose={() => { setSelectedConsulta(null); onClose(); }} size="xl">
              <ModalOverlay />
              <ModalContent>
                <ModalHeader>Detalhes da Consulta</ModalHeader>
                <ModalCloseButton />
                <ModalBody>
                  {selectedConsulta ? (
                    <Stack spacing={3}>
                      <Box>
                        <Text fontSize="sm" color="gray.500">Paciente</Text>
                        <Text fontWeight="bold">{selectedConsulta.pacientes?.nome_completo || '-'}</Text>
                        <Text fontSize="sm">CPF: {selectedConsulta.pacientes?.cpf || '-'}</Text>
                        <Text fontSize="sm">Telefone: {selectedConsulta.pacientes?.telefone || '-'}</Text>
                        <Text fontSize="sm">Email: {selectedConsulta.pacientes?.email || '-'}</Text>
                      </Box>
                      <Divider />
                      <Box>
                        <Text fontSize="sm" color="gray.500">Agendamento</Text>
                        <Text fontWeight="bold">{selectedConsulta.data_consulta || '-'}</Text>
                        <Text>Especialidade: {selectedConsulta.especialidade || '-'}</Text>
                        <Text>Valor: {selectedConsulta.valor ? `R$ ${Number(selectedConsulta.valor).toFixed(2)}` : '-'}</Text>
                        <Text>Status: {selectedConsulta.status || '-'}</Text>
                      </Box>
                      <Divider />
                      <Box>
                        <Text fontSize="sm" color="gray.500">Motivo</Text>
                        <Text>{selectedConsulta.motivo || '-'}</Text>
                      </Box>
                      <Box>
                        <Text fontSize="sm" color="gray.500">Observações</Text>
                        <Text>{selectedConsulta.observacoes || '-'}</Text>
                      </Box>
                      <Divider />
                      <Box>
                        <Text fontSize="sm" color="gray.500">Operador</Text>
                        <Text>{selectedConsulta.usuarios?.nome || (selectedConsulta.usuarios && selectedConsulta.usuarios[0]?.nome) || '-'}</Text>
                      </Box>
                    </Stack>
                  ) : (
                    <Text>Carregando...</Text>
                  )}
                </ModalBody>
                <ModalFooter>
                  <Button variant="ghost" mr={3} onClick={() => { setSelectedConsulta(null); onClose(); }}>
                    Fechar
                  </Button>
                </ModalFooter>
              </ModalContent>
            </Modal>
      </Box>
    </MainLayout>
  );
}
