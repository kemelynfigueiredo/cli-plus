import {
  Box,
  Button,
  FormControl,
  FormLabel,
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
  Divider
} from "@chakra-ui/react";

import { useState } from "react";
import MainLayout from "../../components/layout/MainLayout";
import colors from "../../theme/colors";
import { apiFetch } from "../../services/api";

export default function AgendamentoForm({ compact = false, pacienteInicial = null, onSuccess = null }) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    // Dados do paciente
    cpf: pacienteInicial?.cpf || "",
    nome_completo: pacienteInicial?.nome_completo || "",
    data_nascimento: "",
    sexo: "",
    telefone: "",
    email: "",
    endereco: "",
    cidade: "",
    estado: "",
    cep: "",
    convenio: "",
    // Dados da consulta
    data_consulta: "",
    especialidade: "",
    motivo: "",
    observacoes: "",
    valor: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const formatarCPF = (value) => {
    return value
      .replace(/\D/g, "")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
      .slice(0, 14);
  };

  const handleCPFChange = (e) => {
    const formatted = formatarCPF(e.target.value);
    setFormData(prev => ({
      ...prev,
      cpf: formatted
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validar CPF (11 dígitos)
      const cpfLimpo = formData.cpf.replace(/\D/g, "");
      if (cpfLimpo.length !== 11) {
        toast({
          title: "Erro",
          description: "CPF deve conter 11 dígitos",
          status: "error",
          duration: 3000,
          isClosable: true
        });
        setLoading(false);
        return;
      }

      // Validar campos obrigatórios
      if (!formData.nome_completo || !formData.data_consulta) {
        toast({
          title: "Erro",
          description: "Preenchimento obrigatório: Nome completo e Data da consulta",
          status: "error",
          duration: 3000,
          isClosable: true
        });
        setLoading(false);
        return;
      }

      // Preparar dados para enviar (sem máscara no CPF)
      const dataToSend = {
        ...formData,
        cpf: cpfLimpo,
        valor: formData.valor ? parseFloat(formData.valor) : null,
        status: "agendada"
      };

      const response = await apiFetch("/consultas", {
        method: "POST",
        body: JSON.stringify(dataToSend)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Erro ao agendar consulta");
      }

      const result = await response.json();

      toast({
        title: "Sucesso!",
        description: "Consulta agendada com sucesso",
        status: "success",
        duration: 3000,
        isClosable: true
      });

      if (onSuccess) {
        onSuccess();
      }

      // Limpar formulário
      setFormData({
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
        valor: ""
      });

    } catch (error) {
      toast({
        title: "Erro",
        description: error.message || "Erro ao agendar consulta",
        status: "error",
        duration: 3000,
        isClosable: true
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

      <Box
        bg="white"
        p={8}
        borderRadius="15px"
        boxShadow="lg"
        maxW="1000px"
      >
        <form onSubmit={handleSubmit}>
          <VStack spacing={8}>

            {/* SEÇÃO: DADOS DO PACIENTE */}
            <Box w="100%">
              <Heading size="md" mb={4} color={colors.primary}>
                Dados do Paciente
              </Heading>
              <Divider mb={4} />

              <Grid
                templateColumns="repeat(2, 1fr)"
                gap={4}
              >
                <FormControl isRequired>
                  <FormLabel fontWeight="bold">CPF</FormLabel>
                  <Input
                    name="cpf"
                    value={formData.cpf}
                    onChange={handleCPFChange}
                    placeholder="000.000.000-00"
                    size="lg"
                    borderColor={colors.secondary}
                    _focus={{ borderColor: colors.primary }}
                  />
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

              <Grid
                templateColumns="repeat(2, 1fr)"
                gap={4}
              >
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

            {/* BOTÕES */}
            <HStack w="100%" justifyContent="flex-end" spacing={4}>
              <Button
                variant="outline"
                size="lg"
                px={8}
                onClick={() => {
                  setFormData({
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
                    valor: ""
                  });
                }}
              >
                Limpar
              </Button>
              <Button
                bg={colors.primary}
                color="white"
                size="lg"
                px={8}
                type="submit"
                isDisabled={loading}
                _hover={{ bg: colors.secondary }}
              >
                {loading ? <Spinner size="sm" /> : "Agendar Consulta"}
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
