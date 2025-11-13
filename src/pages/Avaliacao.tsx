import { EvaluationForm } from "@/components/EvaluationForm";
import logoSvg from "@/assets/logo.svg";

const Avaliacao = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="bg-white text-foreground p-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex flex-col items-center gap-4 mb-2">
            <img src={logoSvg} alt="MSV Adventure Logo" className="h-10 w-auto" />
            <h1 className="text-2xl font-bold">Sistema de Avaliação de Desempenho</h1>
          </div>
          <p className="text-muted-foreground mt-2">Preencha todos os campos obrigatórios</p>
        </div>
      </div>
      <EvaluationForm />
    </div>
  );
};

export default Avaliacao;
