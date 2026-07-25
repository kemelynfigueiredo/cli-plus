import {
  Box,
  Flex,
  Image,
  Text,
  Heading,
  Input,
  Button,
  Checkbox,
  VStack,
  Card,
  CardBody
} from "@chakra-ui/react";

import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { supabase } from "../../services/supabaseClient";

import logo from "../../assets/img/logo.png";

export default function Login() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (authError) throw authError;
      const token = data?.session?.access_token || data?.access_token;
      if (!token) throw new Error('Não foi possível obter token de autenticação');
      localStorage.setItem('token', token);
      navigate('/agendamento');
    } catch (e) {
      setError(e.message || 'Erro no login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Flex
      minH="100vh"
      bg="#f4f8fc"
    >

      {/* LADO ESQUERDO */}

      <Flex
        flex="1"
        justify="center"
        align="center"
        bg="linear-gradient(to bottom, #e8f4ff, #ffffff)"
      >
        <Box textAlign="center">

          <Image
            src={logo}
            w="350px"
            mx="auto"
          />

        </Box>
      </Flex>

      {/* LADO DIREITO */}

      <Flex
        flex="1"
        justify="center"
        align="center"
        p={10}
      >

        <Card
          w="500px"
          shadow="xl"
          borderRadius="20px"
        >

          <CardBody p={10}>

            <VStack spacing={6}>

              <Heading
                color="#0B4D87"
                size="lg"
              >
                Bem-vindo!
              </Heading>

              <Text color="gray.500">
                Insira suas credenciais para acessar o sistema.
              </Text>

              <Box w="100%">
                <Text mb={2}>
                  E-mail:
                </Text>

                <Input
                  placeholder="Digite seu e-mail"
                  size="lg"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Box>

              <Box w="100%">
                <Text mb={2}>
                  Senha:
                </Text>

                <Input
                  type="password"
                  placeholder="Digite sua senha"
                  size="lg"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </Box>

              {error && (
                <Text color="red.500">{error}</Text>
              )}

              <Checkbox
                alignSelf="start"
              >
                Manter conectado
              </Checkbox>

              <Button
                colorScheme="blue"
                bg="#0B4D87"
                w="100%"
                size="lg"
                onClick={handleLogin}
                isLoading={loading}
              >
                Acessar Sistema
              </Button>

            </VStack>

          </CardBody>

        </Card>

      </Flex>

    </Flex>
  );
}