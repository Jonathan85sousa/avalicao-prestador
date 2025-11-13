# Código do Google Apps Script para Receber Avaliações

## Instruções de Configuração

1. Acesse [Google Apps Script](https://script.google.com)
2. Clique em "Novo projeto"
3. Cole o código abaixo no editor
4. Clique em "Implantar" > "Nova implantação"
5. Selecione "Aplicativo da Web"
6. Configure:
   - **Executar como**: Você mesmo
   - **Quem tem acesso**: Qualquer pessoa
7. Clique em "Implantar"
8. Copie a URL do Web App e cole no campo "URL do Google Apps Script" na aplicação

## Código do Apps Script (doGet)

```javascript
function doGet(e) {
  // Tratar requisições GET (não usado, mas necessário para alguns casos)
  return ContentService.createTextOutput(JSON.stringify({
    status: 'ready',
    message: 'Use POST para enviar avaliações'
  })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    // Receber dados da avaliação
    const data = JSON.parse(e.postData.contents);
    
    // Criar novo documento do Google Docs
    const doc = DocumentApp.create('Relatório de Avaliação - ' + data.employee.name + ' - ' + new Date().toLocaleDateString('pt-BR'));
    const body = doc.getBody();
    
    // Adicionar título
    const title = body.appendParagraph('MSV ADVENTURE');
    title.setHeading(DocumentApp.ParagraphHeading.HEADING1);
    title.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    
    const subtitle = body.appendParagraph('RELATÓRIO DE AVALIAÇÃO DE DESEMPENHO INDIVIDUAL');
    subtitle.setHeading(DocumentApp.ParagraphHeading.HEADING2);
    subtitle.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    
    body.appendParagraph(''); // Espaço
    
    // Data da avaliação
    body.appendParagraph('Data: ' + new Date(data.createdAt).toLocaleDateString('pt-BR'));
    body.appendParagraph(''); // Espaço
    
    // Dados do funcionário
    const employeeSection = body.appendParagraph('DADOS DO FUNCIONÁRIO');
    employeeSection.setHeading(DocumentApp.ParagraphHeading.HEADING3);
    
    body.appendParagraph('Nome: ' + data.employee.name);
    body.appendParagraph('Cargo: ' + data.employee.position);
    body.appendParagraph('Avaliador(a): ' + data.employee.evaluatorName);
    body.appendParagraph('Período do Treinamento: ' + data.employee.trainingStartDate + ' até ' + data.employee.trainingEndDate);
    body.appendParagraph(''); // Espaço
    
    // Resultados por seção
    data.sections.forEach(function(section) {
      const sectionTitle = body.appendParagraph(section.title);
      sectionTitle.setHeading(DocumentApp.ParagraphHeading.HEADING3);
      
      const percentage = Math.round((section.total / 25) * 100);
      body.appendParagraph('Pontuação: ' + section.total + '/25 (' + percentage + '%)');
      
      // Critérios
      section.criteria.forEach(function(criteria, index) {
        body.appendParagraph((index + 1) + '. ' + criteria.description + ': ' + criteria.score + '/5');
      });
      
      body.appendParagraph(''); // Espaço
    });
    
    // Resultado final
    const resultSection = body.appendParagraph('RESULTADO FINAL');
    resultSection.setHeading(DocumentApp.ParagraphHeading.HEADING3);
    
    body.appendParagraph('Pontuação Total: ' + data.totalScore + '/100');
    body.appendParagraph('Percentual: ' + data.percentageScore + '%');
    body.appendParagraph('Nível de Desempenho: ' + data.performanceLevel);
    body.appendParagraph(''); // Espaço
    
    // Pontos Fortes (seções com 80% ou mais)
    const strongSections = data.sections.filter(function(section) {
      return (section.total / 25) * 100 >= 80;
    });
    
    if (strongSections.length > 0) {
      const strongSection = body.appendParagraph('✓ PONTOS FORTES');
      strongSection.setHeading(DocumentApp.ParagraphHeading.HEADING3);
      
      strongSections.forEach(function(section) {
        const sectionPercentage = Math.round((section.total / 25) * 100);
        
        // Título da seção com percentual
        const sectionHeader = body.appendParagraph(section.title + ' - ' + sectionPercentage + '%');
        sectionHeader.setBold(true);
        
        // Destacar pontos positivos (critérios com score >= 4)
        const strongCriteria = section.criteria.filter(function(criteria) {
          return criteria.score >= 4;
        });
        
        if (strongCriteria.length > 0) {
          const strongPointsTitle = body.appendParagraph('Aspectos positivos identificados:');
          strongPointsTitle.setBold(true);
          
          strongCriteria.forEach(function(criteria) {
            const point = body.appendParagraph('✓ ' + criteria.description + ' (Nota: ' + criteria.score + ')');
            point.setIndentFirstLine(20);
          });
        }
        
        // Feedback positivo específico por seção
        const feedbackTitle = body.appendParagraph('Reconhecimento:');
        feedbackTitle.setBold(true);
        
        var feedback = '';
        if (section.title.indexOf('COMPORTAMENTAL') !== -1) {
          feedback = 'EXCELENTE! Demonstra comprometimento exemplar com pontualidade, assiduidade e cumprimento das normas da empresa. Seu comportamento serve de modelo para a equipe. Continue mantendo esse padrão de excelência.';
        } else if (section.title.indexOf('EQUIPE') !== -1) {
          feedback = 'PARABÉNS! Apresenta excelentes habilidades de comunicação e trabalho em equipe. Sua colaboração e iniciativa contribuem significativamente para o ambiente de trabalho positivo e produtivo.';
        } else if (section.title.indexOf('TÉCNICAS') !== -1) {
          feedback = 'MUITO BOM! Demonstra forte domínio técnico e excelente capacidade de executar suas atividades com qualidade. Continue aprimorando suas habilidades para manter este alto nível de desempenho.';
        } else if (section.title.indexOf('POTENCIAL') !== -1) {
          feedback = 'DESTAQUE! Mostra grande potencial de desenvolvimento, resiliência e receptividade a feedbacks. Características essenciais para crescimento contínuo na empresa. Continue nessa trajetória de evolução.';
        } else {
          feedback = 'ÓTIMO DESEMPENHO! Muito satisfatório nesta área. Continue com o excelente trabalho.';
        }
        
        const feedbackText = body.appendParagraph(feedback);
        feedbackText.setIndentFirstLine(20);
        
        body.appendParagraph(''); // Espaço
      });
      
      body.appendParagraph(''); // Espaço extra
    }
    
    // Desempenho Satisfatório (seções entre 60% e 79%)
    const satisfactorySections = data.sections.filter(function(section) {
      var percentage = (section.total / 25) * 100;
      return percentage >= 60 && percentage < 80;
    });
    
    if (satisfactorySections.length > 0) {
      const satisfactorySection = body.appendParagraph('✓ DESEMPENHO SATISFATÓRIO');
      satisfactorySection.setHeading(DocumentApp.ParagraphHeading.HEADING3);
      
      satisfactorySections.forEach(function(section) {
        const sectionPercentage = Math.round((section.total / 25) * 100);
        
        // Título da seção com percentual
        const sectionHeader = body.appendParagraph(section.title + ' - ' + sectionPercentage + '%');
        sectionHeader.setBold(true);
        
        // Destacar pontos bons (critérios com score >= 3)
        const goodCriteria = section.criteria.filter(function(criteria) {
          return criteria.score >= 3;
        });
        
        if (goodCriteria.length > 0) {
          const goodPointsTitle = body.appendParagraph('Pontos positivos identificados:');
          goodPointsTitle.setBold(true);
          
          goodCriteria.forEach(function(criteria) {
            const point = body.appendParagraph('✓ ' + criteria.description + ' (Nota: ' + criteria.score + ')');
            point.setIndentFirstLine(20);
          });
        }
        
        // Feedback positivo mas com orientação de melhoria
        const feedbackTitle = body.appendParagraph('Avaliação:');
        feedbackTitle.setBold(true);
        
        var feedback = '';
        if (section.title.indexOf('COMPORTAMENTAL') !== -1) {
          feedback = 'BOM DESEMPENHO! Demonstra comprometimento adequado com as normas da empresa. Para alcançar excelência, busque ser ainda mais consistente em pontualidade e proatividade no cumprimento de procedimentos.';
        } else if (section.title.indexOf('EQUIPE') !== -1) {
          feedback = 'DESEMPENHO POSITIVO! Colabora bem com a equipe e se comunica adequadamente. Para se destacar, procure tomar mais iniciativa em projetos colaborativos e fortalecer relacionamentos interpessoais.';
        } else if (section.title.indexOf('TÉCNICAS') !== -1) {
          feedback = 'COMPETÊNCIA ADEQUADA! Domina as habilidades técnicas necessárias para suas atividades. Para evoluir, busque aprofundar conhecimentos e assumir tarefas mais desafiadoras.';
        } else if (section.title.indexOf('POTENCIAL') !== -1) {
          feedback = 'BOM POTENCIAL! Demonstra capacidade de desenvolvimento e aprendizagem. Para crescer ainda mais, trabalhe sua autoconfiança e busque feedbacks ativamente para acelerar seu crescimento.';
        } else {
          feedback = 'DESEMPENHO ADEQUADO! Atende às expectativas da função. Continue se desenvolvendo para alcançar níveis mais altos de performance.';
        }
        
        const feedbackText = body.appendParagraph(feedback);
        feedbackText.setIndentFirstLine(20);
        
        body.appendParagraph(''); // Espaço
      });
      
      body.appendParagraph(''); // Espaço extra
    }
    
    // Áreas que Precisam de Atenção (apenas para pontuações abaixo de 60%)
    const criticalSections = data.sections.filter(function(section) {
      return (section.total / 25) * 100 < 60;
    });
    
    if (criticalSections.length > 0) {
      const attentionSection = body.appendParagraph('⚠ ÁREAS QUE PRECISAM DE ATENÇÃO');
      attentionSection.setHeading(DocumentApp.ParagraphHeading.HEADING3);
      
      criticalSections.forEach(function(section) {
        const sectionPercentage = Math.round((section.total / 25) * 100);
        
        // Título da seção com percentual
        const sectionHeader = body.appendParagraph(section.title + ' - ' + sectionPercentage + '%');
        sectionHeader.setBold(true);
        
        // Pontos que precisam melhorar (critérios com score <= 2)
        const weakCriteria = section.criteria.filter(function(criteria) {
          return criteria.score <= 2;
        });
        
        if (weakCriteria.length > 0) {
          const weakPointsTitle = body.appendParagraph('Pontos que precisam melhorar:');
          weakPointsTitle.setBold(true);
          
          weakCriteria.forEach(function(criteria) {
            const point = body.appendParagraph('• ' + criteria.description);
            point.setIndentFirstLine(20);
          });
        }
        
        // Recomendações específicas por seção
        const recommendationsTitle = body.appendParagraph('Recomendações:');
        recommendationsTitle.setBold(true);
        
        var feedback = '';
        if (section.id === 'behavioral') {
          feedback = sectionPercentage <= 35 
            ? 'CRÍTICO: É necessário um plano de ação imediato para melhorar pontualidade, assiduidade e cumprimento de normas. O funcionário demonstra sérias deficiências comportamentais que comprometem o trabalho. Recomenda-se acompanhamento semanal com a liderança e revisão das políticas internas.'
            : 'ATENÇÃO: O funcionário apresenta problemas comportamentais que precisam ser corrigidos. Necessário maior comprometimento com horários e normas da empresa. Sugere-se estabelecer metas semanais e feedback regular para melhorar o desempenho comportamental.';
        } else if (section.id === 'teamwork') {
          feedback = sectionPercentage <= 35
            ? 'CRÍTICO: O funcionário demonstra graves dificuldades de comunicação e relacionamento interpessoal que afetam negativamente a equipe. Requer treinamento urgente em comunicação. Sugere-se sessões de coaching individual e participação em dinâmicas de grupo para desenvolver habilidades colaborativas básicas.'
            : 'ATENÇÃO: Precisa melhorar significativamente a comunicação e trabalho em equipe. As dificuldades de relacionamento interpessoal estão impactando o ambiente de trabalho. Recomenda-se participação em atividades colaborativas e feedback constante sobre interações com colegas.';
        } else if (section.id === 'technical') {
          feedback = sectionPercentage <= 35
            ? 'CRÍTICO: O funcionário não demonstra as competências técnicas mínimas necessárias para a função. Necessário plano de capacitação intensivo com cronograma definido. Sugere-se mentoria técnica diária, cursos específicos e acompanhamento constante das atividades até atingir nível satisfatório.'
            : 'ATENÇÃO: As habilidades técnicas estão abaixo do esperado para a função. Requer aprimoramento técnico através de treinamentos específicos e acompanhamento mais próximo. Sugere-se definir metas de aprendizagem e avaliações periódicas.';
        } else if (section.id === 'potential') {
          feedback = sectionPercentage <= 35
            ? 'CRÍTICO: O funcionário demonstra baixa resiliência e dificuldade de aprendizagem que limitam seu desenvolvimento. Fundamental desenvolver estas competências com urgência. Recomenda-se acompanhamento individualizado, definição de objetivos pequenos e alcançáveis, e feedback positivo constante para construir confiança.'
            : 'ATENÇÃO: Precisa trabalhar autoconfiança, resiliência e receptividade a feedbacks. O potencial de desenvolvimento está sendo limitado por estas questões. Sugere-se sessões de desenvolvimento pessoal e estabelecimento de metas graduais de crescimento.';
        } else {
          feedback = 'ATENÇÃO: Esta área apresenta desempenho insatisfatório e requer atenção especial e acompanhamento individualizado para melhoria.';
        }
        
        const recommendationText = body.appendParagraph(feedback);
        recommendationText.setIndentFirstLine(20);
        
        body.appendParagraph(''); // Espaço
      });
      
      body.appendParagraph(''); // Espaço extra
    }
    
    // Feedbacks e Considerações Finais
    const feedbackSection = body.appendParagraph('FEEDBACKS E CONSIDERAÇÕES FINAIS');
    feedbackSection.setHeading(DocumentApp.ParagraphHeading.HEADING3);
    
    // Feedback do Avaliador
    const evaluatorFeedbackTitle = body.appendParagraph('Feedback do Avaliador(a):');
    evaluatorFeedbackTitle.setBold(true);
    
    if (data.evaluatorComments && data.evaluatorComments.trim() !== '') {
      const evaluatorText = body.appendParagraph(data.evaluatorComments);
      evaluatorText.setIndentFirstLine(20);
    } else {
      body.appendParagraph('Nenhum comentário registrado.');
    }
    body.appendParagraph(''); // Espaço
    
    // Feedback do Funcionário
    const employeeFeedbackTitle = body.appendParagraph('Feedback do Funcionário(a) Avaliado(a):');
    employeeFeedbackTitle.setBold(true);
    
    if (data.employeeComments && data.employeeComments.trim() !== '') {
      const employeeText = body.appendParagraph(data.employeeComments);
      employeeText.setIndentFirstLine(20);
    } else {
      body.appendParagraph('Nenhum comentário registrado.');
    }
    body.appendParagraph(''); // Espaço
    
    
    // Assinaturas
    const signaturesSection = body.appendParagraph('ASSINATURAS');
    signaturesSection.setHeading(DocumentApp.ParagraphHeading.HEADING3);
    
    body.appendParagraph('');
    body.appendParagraph('_________________________');
    body.appendParagraph(data.employee.evaluatorName);
    body.appendParagraph('Avaliador(a)');
    body.appendParagraph('');
    body.appendParagraph('_________________________');
    body.appendParagraph(data.employee.name);
    body.appendParagraph('Funcionário(a) Avaliado(a)');
    
    // Salvar documento
    doc.saveAndClose();
    
    // Retornar resposta de sucesso
    return ContentService.createTextOutput(JSON.stringify({
      status: 'success',
      message: 'Relatório criado com sucesso!',
      documentId: doc.getId(),
      documentUrl: doc.getUrl()
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}
```

## Observações Importantes

- O código cria um novo documento do Google Docs para cada avaliação enviada
- O documento é criado na sua conta do Google Drive
- O nome do documento inclui o nome do funcionário e a data
- Você pode modificar o código para personalizar o formato do relatório
- Para acessar os documentos criados, vá para seu [Google Drive](https://drive.google.com)
