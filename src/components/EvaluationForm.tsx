import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { Building2, User, Calendar as CalendarIcon, Trophy, Star, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Evaluation, Employee, EvaluationSection, EvaluationCriteria } from "@/types/evaluation";
import { EVALUATION_CRITERIA, PERFORMANCE_LEVELS } from "@/types/evaluation";

// URL do Google Apps Script - Configure sua própria URL aqui
const GOOGLE_APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbx8BnQJ3rnNa-HzW1hwD_SplvYAL93gILeaTgBQsCNRZMFrb_XT1QklqChybOB34OJm/exec";

const ScoreButton = ({
  score,
  currentScore,
  onClick,
  label,
}: {
  score: number;
  currentScore: number;
  onClick: () => void;
  label: string;
}) => {
  const isSelected = currentScore === score;

  return (
    <Button
      type="button"
      variant={isSelected ? "default" : "outline"}
      size="sm"
      onClick={onClick}
      className={`${isSelected ? "bg-primary text-primary-foreground hover:bg-primary-dark" : "hover:bg-muted"} transition-all duration-200 min-w-[60px]`}
    >
      <div className="text-center">
        <div className="text-lg font-bold">{score}</div>
        <div className="text-xs opacity-90">{label}</div>
      </div>
    </Button>
  );
};

export const EvaluationForm = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState<Employee>({
    name: "",
    position: "",
    evaluatorName: "",
    trainingStartDate: "",
    trainingEndDate: "",
    evaluationDate: new Date().toISOString().split("T")[0],
  });

  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);

  const [sections, setSections] = useState<EvaluationSection[]>([
    {
      id: "behavioral",
      title: "COMPORTAMENTAL",
      criteria: EVALUATION_CRITERIA.behavioral.map((desc, index) => ({
        id: `behavioral-${index}`,
        description: desc,
        score: 0,
      })),
      total: 0,
    },
    {
      id: "teamwork",
      title: "TRABALHO EM EQUIPE",
      criteria: EVALUATION_CRITERIA.teamwork.map((desc, index) => ({
        id: `teamwork-${index}`,
        description: desc,
        score: 0,
      })),
      total: 0,
    },
    {
      id: "technical",
      title: "COMPETÊNCIAS TÉCNICAS",
      criteria: EVALUATION_CRITERIA.technical.map((desc, index) => ({
        id: `technical-${index}`,
        description: desc,
        score: 0,
      })),
      total: 0,
    },
    {
      id: "potential",
      title: "INDICADOR DE POTENCIAL",
      criteria: EVALUATION_CRITERIA.potential.map((desc, index) => ({
        id: `potential-${index}`,
        description: desc,
        score: 0,
      })),
      total: 0,
    },
  ]);

  const [evaluatorComments, setEvaluatorComments] = useState("");
  const [isSending, setIsSending] = useState(false);

  const updateCriteriaScore = (sectionId: string, criteriaId: string, score: number) => {
    setSections((prevSections) =>
      prevSections.map((section) => {
        if (section.id === sectionId) {
          const updatedCriteria = section.criteria.map((criteria) =>
            criteria.id === criteriaId ? { ...criteria, score } : criteria,
          );
          const total = updatedCriteria.reduce((sum, criteria) => sum + criteria.score, 0);
          return { ...section, criteria: updatedCriteria, total };
        }
        return section;
      }),
    );
  };

  const calculateTotalScore = () => {
    return sections.reduce((total, section) => total + section.total, 0);
  };

  const calculatePercentage = () => {
    const totalScore = calculateTotalScore();
    const maxScore = sections.length * 5 * 5; // 4 sections * 5 criteria * 5 max score
    return Math.round((totalScore / maxScore) * 100);
  };

  const getPerformanceLevel = () => {
    const percentage = calculatePercentage();
    for (const [key, level] of Object.entries(PERFORMANCE_LEVELS)) {
      if (percentage >= level.min && percentage <= level.max) {
        return { key, ...level };
      }
    }
    return { key: "critical", ...PERFORMANCE_LEVELS.critical };
  };

  // Function to get specific feedback for problematic sections
  const getFeedbackForSection = (sectionId: string, percentage: number): string => {
    const feedbacks = {
      behavioral:
        percentage <= 35
          ? "É necessário um plano de ação imediato para melhorar pontualidade, assiduidade e cumprimento de normas. Recomenda-se acompanhamento semanal com a liderança e revisão das políticas internas."
          : "Necessário maior comprometimento com horários e normas da empresa. Sugere-se estabelecer metas semanais e feedback regular para melhorar o desempenho comportamental.",
      teamwork:
        percentage <= 35
          ? "Requer treinamento urgente em comunicação e relacionamento interpessoal. Sugere-se sessões de coaching individual e participação em dinâmicas de grupo para desenvolver habilidades colaborativas."
          : "Precisa desenvolver melhor comunicação e trabalho em equipe. Recomenda-se participação em atividades colaborativas e feedback constante sobre interações com colegas.",
      technical:
        percentage <= 35
          ? "Necessário plano de capacitação intensivo com cronograma definido. Sugere-se mentoria técnica, cursos específicos e acompanhamento diário das atividades até atingir nível satisfatório."
          : "Requer aprimoramento técnico através de treinamentos específicos e acompanhamento mais próximo. Sugere-se definir metas de aprendizagem e avaliações periódicas.",
      potential:
        percentage <= 35
          ? "Fundamental desenvolver resiliência e capacidade de aprendizagem. Recomenda-se acompanhamento psicológico se necessário, definição de objetivos pequenos e alcançáveis, e feedback positivo constante."
          : "Necessário trabalhar autoconfiança e receptividade a feedbacks. Sugere-se sessões de desenvolvimento pessoal e estabelecimento de metas graduais de crescimento.",
    };

    return (
      feedbacks[sectionId as keyof typeof feedbacks] ||
      "Requer atenção especial e acompanhamento individualizado para melhoria do desempenho."
    );
  };

  const handleSendToGoogleDocs = async () => {
    if (!employee.name || !employee.position || !employee.evaluatorName) {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor, preencha todas as informações do funcionário antes de enviar.",
        variant: "destructive",
      });
      return;
    }

    if (calculateTotalScore() === 0) {
      toast({
        title: "Avaliação incompleta",
        description: "Por favor, complete ao menos alguns critérios antes de enviar.",
        variant: "destructive",
      });
      return;
    }

    setIsSending(true);

    try {
      const evaluation = {
        employee,
        sections,
        totalScore: calculateTotalScore(),
        percentageScore: calculatePercentage(),
        performanceLevel: getPerformanceLevel().label,
        evaluatorComments,
        createdAt: new Date().toISOString(),
      };

      await fetch(GOOGLE_APPS_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "text/plain",
        },
        body: JSON.stringify(evaluation),
      });

      toast({
        title: "Sucesso!",
        description: "Relatório enviado para o Google Docs! Verifique seu documento.",
      });
    } catch (error) {
      console.error("Erro ao enviar:", error);
      toast({
        title: "Erro",
        description: "Falha ao enviar o relatório. Verifique a URL e tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsSending(false);
    }
  };

  const performanceLevel = getPerformanceLevel();
  const totalScore = calculateTotalScore();
  const percentage = calculatePercentage();

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Header */}
      <Card className="bg-gradient-card shadow-medium">
        <CardHeader className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <Building2 className="h-8 w-8 text-primary" />
            <CardTitle className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              MSV ADVENTURE
            </CardTitle>
          </div>
          <div className="text-xl font-semibold text-foreground">AVALIAÇÃO DE DESEMPENHO INDIVIDUAL</div>
        </CardHeader>
      </Card>

      {/* Employee Information */}
      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            IDENTIFICAÇÃO
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="name">Nome do Colaborador</Label>
            <Input
              id="name"
              value={employee.name}
              onChange={(e) => setEmployee({ ...employee, name: e.target.value })}
              placeholder="Digite o nome completo"
            />
          </div>
          <div>
            <Label htmlFor="position">Cargo</Label>
            <Input
              id="position"
              value={employee.position}
              onChange={(e) => setEmployee({ ...employee, position: e.target.value })}
              placeholder="Digite o cargo"
            />
          </div>
          <div>
            <Label htmlFor="evaluator">Nome do Avaliador(a)</Label>
            <Input
              id="evaluator"
              value={employee.evaluatorName}
              onChange={(e) => setEmployee({ ...employee, evaluatorName: e.target.value })}
              placeholder="Nome do avaliador"
            />
          </div>
          <div>
            <Label htmlFor="startDate">Período Inicial</Label>
            <Popover open={startDateOpen} onOpenChange={setStartDateOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn("w-full justify-start text-left font-normal", !startDate && "text-muted-foreground")}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {startDate ? format(startDate, "dd/MM/yyyy") : <span>Selecione a data</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={startDate}
                  onSelect={(date) => {
                    setStartDate(date);
                    setEmployee({ ...employee, trainingStartDate: date ? format(date, "dd/MM/yyyy") : "" });
                    setStartDateOpen(false);
                  }}
                  initialFocus
                  className="pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>
          <div>
            <Label htmlFor="endDate">Término da Avaliação</Label>
            <Popover open={endDateOpen} onOpenChange={setEndDateOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn("w-full justify-start text-left font-normal", !endDate && "text-muted-foreground")}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {endDate ? format(endDate, "dd/MM/yyyy") : <span>Selecione a data</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={endDate}
                  onSelect={(date) => {
                    setEndDate(date);
                    setEmployee({ ...employee, trainingEndDate: date ? format(date, "dd/MM/yyyy") : "" });
                    setEndDateOpen(false);
                  }}
                  initialFocus
                  className="pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>
        </CardContent>
      </Card>

      {/* Evaluation Sections */}
      {sections.map((section) => (
        <Card key={section.id} className="shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 text-primary" />
                {section.title}
              </div>
              <Badge variant="outline" className="text-lg px-3 py-1">
                {section.total}/25
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {section.criteria.map((criteria) => (
              <div key={criteria.id} className="space-y-3">
                <p className="text-sm font-medium text-foreground uppercase">{criteria.description}</p>
                <div className="flex gap-2 flex-wrap">
                  <ScoreButton
                    score={5}
                    currentScore={criteria.score}
                    onClick={() => updateCriteriaScore(section.id, criteria.id, 5)}
                    label="Excelente"
                  />
                  <ScoreButton
                    score={4}
                    currentScore={criteria.score}
                    onClick={() => updateCriteriaScore(section.id, criteria.id, 4)}
                    label="Bom"
                  />
                  <ScoreButton
                    score={3}
                    currentScore={criteria.score}
                    onClick={() => updateCriteriaScore(section.id, criteria.id, 3)}
                    label="Regular"
                  />
                  <ScoreButton
                    score={2}
                    currentScore={criteria.score}
                    onClick={() => updateCriteriaScore(section.id, criteria.id, 2)}
                    label="Insatisfatório"
                  />
                  <ScoreButton
                    score={1}
                    currentScore={criteria.score}
                    onClick={() => updateCriteriaScore(section.id, criteria.id, 1)}
                    label="Crítico"
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}

      {/* Performance Summary - Moved to end before comments */}
      {totalScore > 0 && (
        <Card className="shadow-medium border-l-4 border-l-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-primary" />
              RESUMO DE DESEMPENHO
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-lg font-medium">Pontuação Total:</span>
                <span className="text-2xl font-bold text-primary">{totalScore}/100</span>
              </div>
              <Progress value={percentage} className="h-3" />
              <div className="flex items-center justify-between">
                <span className="text-lg font-medium">Percentual:</span>
                <Badge className={`text-lg px-4 py-2 bg-${performanceLevel.color} text-white`}>
                  {percentage}% - {performanceLevel.label}
                </Badge>
              </div>
              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  <strong>Descrição:</strong> {performanceLevel.description}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Areas for Improvement - Only show for critical and unsatisfactory performance */}
      {totalScore > 0 &&
        (performanceLevel.label === "Desempenho Crítico" || performanceLevel.label === "Abaixo do Esperado") && (
          <Card className="shadow-medium border-l-4 border-l-destructive">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="h-5 w-5" />
                ÁREAS QUE PRECISAM DE ATENÇÃO
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {sections
                  .filter((section) => (section.total / 25) * 100 < 60) // Seções com menos de 60%
                  .map((section) => {
                    const sectionPercentage = Math.round((section.total / 25) * 100);
                    const feedbacks = getFeedbackForSection(section.id, sectionPercentage);

                    return (
                      <div key={section.id} className="border border-destructive/20 rounded-lg p-4 bg-destructive/5">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-semibold text-destructive">{section.title}</h4>
                          <Badge variant="destructive" className="text-sm">
                            {sectionPercentage}%
                          </Badge>
                        </div>
                        <div className="space-y-2">
                          <p className="text-sm text-muted-foreground">
                            <strong>Pontos críticos identificados:</strong>
                          </p>
                          <ul className="text-sm space-y-1 ml-4">
                            {section.criteria
                              .filter((criteria) => criteria.score <= 2)
                              .map((criteria) => (
                                <li key={criteria.id} className="list-disc text-destructive">
                                  {criteria.description}
                                </li>
                              ))}
                          </ul>
                          <div className="mt-3 p-3 bg-muted/50 rounded-md">
                            <p className="text-sm">
                              <strong>Recomendações:</strong> {feedbacks}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </CardContent>
          </Card>
        )}

      {/* Comments */}
      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle>CONSIDERAÇÕES FINAIS</CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <Label htmlFor="evaluator-comments">Comentários do Avaliador</Label>
            <Textarea
              id="evaluator-comments"
              value={evaluatorComments}
              onChange={(e) => setEvaluatorComments(e.target.value)}
              placeholder="Comentários e observações do avaliador..."
              rows={4}
            />
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex justify-center">
        <Button variant="default" size="lg" className="px-8" onClick={handleSendToGoogleDocs} disabled={isSending}>
          {isSending ? "Enviando..." : "Enviar Relatório"}
        </Button>
      </div>
    </div>
  );
};
