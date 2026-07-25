import {
  Heading,
  Input,
  Button,
  VStack
} from "@chakra-ui/react";

import MainLayout from "../../components/layout/MainLayout";

export default function PacienteForm() {

  return (
    <MainLayout>

      <Heading mb={5}>
        Cadastro de Paciente
      </Heading>

      <VStack spacing={4}>

        <Input placeholder="Nome Completo" />

        <Input placeholder="CPF" />

        <Input placeholder="Telefone" />

        <Input placeholder="Email" />

        <Button colorScheme="blue">
          Salvar
        </Button>

      </VStack>

    </MainLayout>
  );
}