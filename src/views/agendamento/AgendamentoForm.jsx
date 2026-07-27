import {
  Box,
  Button,
  FormControl,
  FormLabel,
  FormErrorMessage,
  FormHelperText,
  Input,
  Select,
  Textarea,
  VStack,
  HStack,
  Grid,
  Heading,
  Text,
  useToast,
  Spinner,
  Divider,
} from "@chakra-ui/react";
import { useState, useEffect, useCallback } from "react";
import MainLayout from "../../components/layout/MainLayout";
import colors from "../../theme/colors";
import { apiFetch } from "../../services/api";
import usePaciente from "../../hooks/usePaciente";

const initialFormState = {
  cpf: "",
  nome_completo: "",
  data_nascimento: "",
  sexo: "",
  telefone: "",
  email: "",
  endereco: "",
  cidade: "",
  estado: "",
  cep: "",
  convenio: "",
  data_consulta: "",
  especialidade: "",
  motivo: "",
  observacoes: "",
  valor: "",
};

export default function AgendamentoForm({
  compact = false,
  pacienteInicial = null,
  onSuccess = null,
}) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState(() => ({
    ...initialFormState,
    ...pacienteInicial,
  }));

  const {
    paciente,
    loading: pacienteLoading,
    error: pacienteError,
  } = usePaciente(formData.cpf);

  // Auxiliar de formatação
  const formatarCPF = (value) => {
    return value
      .replace(/\D/g, "")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
      .slice(0, 14);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCPFChange = (e) => {
    const formatted = formatarCPF(e.target.value);
    setFormData((prev) => ({ ...prev, cpf: formatted }));
  };

  // Preenche automaticamente quando o hook encontra o paciente
  useEffect(() => {
    if (!paciente) return;

    setFormData((prev) => ({
      ...prev,
      nome_completo: paciente.nome_completo || prev.nome_completo,
      data_nascimento: paciente.data_nascimento || prev.data_nascimento,
      sexo: paciente.sexo || prev.sexo,
      telefone: paciente.telefone || prev.telefone,
      email: paciente.email || prev.email,
      endereco: paciente.endereco || prev.endereco,
      cidade: paciente.cidade || prev.cidade,
      estado: paciente.estado || prev.estado,
      cep: paciente.cep || prev.cep,
      convenio: paciente.convenio || prev.convenio,
    }));
  }, [paciente]);

  const handleReset = useCallback(() => {
    setFormData(initialFormState);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const cpfLimpo = formData.cpf.replace(/\D/g, "");
      if (cpfLimpo.length !== 11) {
        toast({
          title: "Erro no CPF",
          description: "O CPF deve conter exatamente 11 dígitos.",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
        setLoading(false);
        return;
      }

      if (!formData.nome_completo || !formData.data_consulta) {
        toast({
          title: "Campos obrigatórios",
          description: "Preencha o Nome Completo e a Data da Consulta.",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
        setLoading(false);
        return;
      }

      // Prepara os dados para o backend (incluindo e-mail do paciente para o comprovante)
      const dataToSend = {
        ...formData,
        cpf: cpfLimpo,
        valor: formData.valor ? parseFloat(formData.valor) : null,
        status: "agendada",
      };

      // Dispara a requisição -> Seu backend cria a consulta e já envia o PDF no e-mail
      const response = await apiFetch("/consultas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataToSend),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || errorData.erro || "Erro ao agendar consulta.");
      }

      // Notificação confirmando o agendamento e o envio do e-mail
      toast({
        title: "Consulta Agendada!",
        description: formData.email
          ? `Agendamento concluído. O comprovante em PDF foi enviado para ${formData.email}.`
          : "Consulta agendada com sucesso.",
        status: "success",
        duration: 5000,
        isClosable: true,
      });

      handleReset();

      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      toast({
        title: "Erro ao Agendar",
        description: error.message || "Ocorreu um erro inesperado.",
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const content = (
    <Box>
      <Heading mb={2} color={colors.primary}>
        Agendar Consulta
      </Heading>
      <Text mb={8} color="gray.600">
        Preencha os dados abaixo para agendar uma nova consulta
      </Text>

      <Box bg="white" p={8} borderRadius="15px" boxShadow="lg" maxW="1000px">
        <form onSubmit={handleSubmit}>
          <VStack spacing={8}>
            {/* SEÇÃO: DADOS DO PACIENTE */}
            <Box w="100%">
              <Heading size="md" mb={4} color={colors.primary}>
                Dados do Paciente
              </Heading>
              <Divider mb={4} />

              <Grid templateColumns="repeat(2, 1fr)" gap={4}>
                <FormControl isRequired isInvalid={!!pacienteError}>
                  <FormLabel fontWeight="bold">
                    CPF{" "}
                    {pacienteLoading && (
                      <Spinner size="xs" ml={2} color={colors.primary} />
                    )}
                  </FormLabel>
                  <Input
                    name="cpf"
                    value={formData.cpf}
                    onChange={handleCPFChange}
                    placeholder="000.000.000-00"
                    size="lg"
                    borderColor={colors.secondary}
                    _focus={{ borderColor: colors.primary }}
                  />
                  {pacienteError ? (
                    <FormErrorMessage>{pacienteError}</FormErrorMessage>
                  ) : (
                    <FormHelperText fontSize="xs">
                      Digite o CPF para buscar dados cadastrados.
                    </FormHelperText>
                  )}
                </FormControl>

                <FormControl isRequired>
                  <FormLabel fontWeight="bold">Nome Completo</FormLabel>
                  <Input
                    name="nome_completo"
                    value={formData.nome_completo}
                    onChange={handleChange}
                    placeholder="Digite o nome completo"
                    size="lg"
                    borderColor={colors.secondary}
                    _focus={{ borderColor: colors.primary }}
                  />
                </FormControl>

                <FormControl>
                  <FormLabel fontWeight="bold">Data de Nascimento</FormLabel>
                  <Input
                    name="data_nascimento"
                    type="date"
                    value={formData.data_nascimento}
                    onChange={handleChange}
                    size="lg"
                    borderColor={colors.secondary}
                    _focus={{ borderColor: colors.primary }}
                  />
                </FormControl>

                <FormControl>
                  <FormLabel fontWeight="bold">Sexo</FormLabel>
                  <Select
                    name="sexo"
                    value={formData.sexo}
                    onChange={handleChange}
                    placeholder="Selecione"
                    size="lg"
                    borderColor={colors.secondary}
                    _focus={{ borderColor: colors.primary }}
                  >
                    <option value="masculino">Masculino</option>
                    <option value="feminino">Feminino</option>
                    <option value="outro">Outro</option>
                  </Select>
                </FormControl>

                <FormControl>
                  <FormLabel fontWeight="bold">Telefone</FormLabel>
                  <Input
                    name="telefone"
                    value={formData.telefone}
                    onChange={handleChange}
                    placeholder="(00) 00000-0000"
                    size="lg"
                    borderColor={colors.secondary}
                    _focus={{ borderColor: colors.primary }}
                  />
                </FormControl>

                <FormControl>
                  <FormLabel fontWeight="bold">Email</FormLabel>
                  <Input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="email@exemplo.com"
                    size="lg"
                    borderColor={colors.secondary}
                    _focus={{ borderColor: colors.primary }}
                  />
                </FormControl>

                <FormControl>
                  <FormLabel fontWeight="bold">Endereço</FormLabel>
                  <Input
                    name="endereco"
                    value={formData.endereco}
                    onChange={handleChange}
                    placeholder="Rua, número"
                    size="lg"
                    borderColor={colors.secondary}
                    _focus={{ borderColor: colors.primary }}
                  />
                </FormControl>

                <FormControl>
                  <FormLabel fontWeight="bold">Cidade</FormLabel>
                  <Input
                    name="cidade"
                    value={formData.cidade}
                    onChange={handleChange}
                    placeholder="Digite a cidade"
                    size="lg"
                    borderColor={colors.secondary}
                    _focus={{ borderColor: colors.primary }}
                  />
                </FormControl>

                <FormControl>
                  <FormLabel fontWeight="bold">Estado</FormLabel>
                  <Input
                    name="estado"
                    value={formData.estado}
                    onChange={handleChange}
                    placeholder="UF"
                    maxLength="2"
                    size="lg"
                    borderColor={colors.secondary}
                    _focus={{ borderColor: colors.primary }}
                  />
                </FormControl>

                <FormControl>
                  <FormLabel fontWeight="bold">CEP</FormLabel>
                  <Input
                    name="cep"
                    value={formData.cep}
                    onChange={handleChange}
                    placeholder="00000-000"
                    size="lg"
                    borderColor={colors.secondary}
                    _focus={{ borderColor: colors.primary }}
                  />
                </FormControl>

                <FormControl gridColumn="span 2">
                  <FormLabel fontWeight="bold">Convênio</FormLabel>
                  <Input
                    name="convenio"
                    value={formData.convenio}
                    onChange={handleChange}
                    placeholder="Nome do convênio (se houver)"
                    size="lg"
                    borderColor={colors.secondary}
                    _focus={{ borderColor: colors.primary }}
                  />
                </FormControl>
              </Grid>
            </Box>

            {/* SEÇÃO: DADOS DA CONSULTA */}
            <Box w="100%">
              <Heading size="md" mb={4} color={colors.primary}>
                Dados da Consulta
              </Heading>
              <Divider mb={4} />

              <Grid templateColumns="repeat(2, 1fr)" gap={4}>
                <FormControl isRequired gridColumn="span 2">
                  <FormLabel fontWeight="bold">Data e Hora da Consulta</FormLabel>
                  <Input
                    name="data_consulta"
                    type="datetime-local"
                    value={formData.data_consulta}
                    onChange={handleChange}
                    size="lg"
                    borderColor={colors.secondary}
                    _focus={{ borderColor: colors.primary }}
                  />
                </FormControl>

                <FormControl>
                  <FormLabel fontWeight="bold">Especialidade</FormLabel>
                  <Input
                    name="especialidade"
                    value={formData.especialidade}
                    onChange={handleChange}
                    placeholder="Ex: Cardiologia, Dermatologia"
                    size="lg"
                    borderColor={colors.secondary}
                    _focus={{ borderColor: colors.primary }}
                  />
                </FormControl>

                <FormControl>
                  <FormLabel fontWeight="bold">Valor</FormLabel>
                  <Input
                    name="valor"
                    type="number"
                    step="0.01"
                    value={formData.valor}
                    onChange={handleChange}
                    placeholder="0.00"
                    size="lg"
                    borderColor={colors.secondary}
                    _focus={{ borderColor: colors.primary }}
                  />
                </FormControl>

                <FormControl gridColumn="span 2">
                  <FormLabel fontWeight="bold">Motivo da Consulta</FormLabel>
                  <Textarea
                    name="motivo"
                    value={formData.motivo}
                    onChange={handleChange}
                    placeholder="Descreva o motivo da consulta"
                    size="lg"
                    borderColor={colors.secondary}
                    _focus={{ borderColor: colors.primary }}
                    resize="vertical"
                    minH="100px"
                  />
                </FormControl>

                <FormControl gridColumn="span 2">
                  <FormLabel fontWeight="bold">Observações</FormLabel>
                  <Textarea
                    name="observacoes"
                    value={formData.observacoes}
                    onChange={handleChange}
                    placeholder="Observações adicionais"
                    size="lg"
                    borderColor={colors.secondary}
                    _focus={{ borderColor: colors.primary }}
                    resize="vertical"
                    minH="100px"
                  />
                </FormControl>
              </Grid>
            </Box>

            {/* BOTÕES DE AÇÃO */}
            <HStack w="100%" justifyContent="flex-end" spacing={4}>
              <Button
                variant="outline"
                size="lg"
                px={8}
                onClick={handleReset}
                isDisabled={loading}
              >
                Limpar
              </Button>
              <Button
                bg={colors.primary}
                color="white"
                size="lg"
                px={8}
                type="submit"
                isLoading={loading}
                loadingText="Agendando e enviando e-mail..."
                _hover={{ bg: colors.secondary }}
              >
                Agendar Consulta
              </Button>
            </HStack>
          </VStack>
        </form>
      </Box>
    </Box>
  );

  if (compact) {
    return content;
  }

  return <MainLayout>{content}</MainLayout>;
}