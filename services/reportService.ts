import { AnalysisResult } from '../types';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType } from 'docx';

// Function to generate PDF from an HTML element
export const generatePdfReport = async (reportElement: HTMLElement, fileName: string): Promise<void> => {
  try {
    const canvas = await html2canvas(reportElement, {
        backgroundColor: '#121a33', // Match brand-dark-secondary background
        scale: 2, // Improve quality
        useCORS: true,
    });
    const imgData = canvas.toDataURL('image/png');
    // Calculate dimensions to fit A4, maintaining aspect ratio
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgProps = pdf.getImageProperties(imgData);
    const imgRatio = imgProps.height / imgProps.width;
    let imgWidth = pdfWidth - 20; // with margin
    let imgHeight = imgWidth * imgRatio;

    if (imgHeight > pdfHeight - 20) {
        imgHeight = pdfHeight - 20;
        imgWidth = imgHeight / imgRatio;
    }
    
    const x = (pdfWidth - imgWidth) / 2;
    const y = 10;

    pdf.addImage(imgData, 'PNG', x, y, imgWidth, imgHeight);
    pdf.save(`Aegis_Report_${fileName.split('.')[0]}.pdf`);
  } catch (error) {
    console.error("Error generating PDF report:", error);
    alert("Could not generate PDF report. See console for details.");
  }
};


// Function to generate DOCX report
export const generateDocxReport = async (result: AnalysisResult, fileName:string): Promise<void> => {
    try {
        const isDeepfake = result.confidenceScore > 50;
        const assessmentText = isDeepfake ? 'Likely Deepfake' : 'Likely Authentic';

        const sections = [
            new Paragraph({
                children: [
                    new TextRun({
                        text: "Aegis Deepfake Analysis Report",
                        bold: true,
                        size: 32,
                        color: "00a896",
                    }),
                ],
                heading: HeadingLevel.TITLE,
                spacing: { after: 200 },
            }),
            new Paragraph({
                children: [
                    new TextRun({ text: "File Analyzed: ", bold: true, size: 24 }),
                    new TextRun({ text: fileName, size: 24 }),
                ],
                spacing: { after: 400 },
            }),
            new Paragraph({
                children: [
                    new TextRun({ text: "Assessment: ", bold: true, size: 28 }),
                    new TextRun({
                        text: `${assessmentText} (Confidence: ${result.confidenceScore}%)`,
                        color: isDeepfake ? "f04f4f" : "06d6a0",
                        bold: true,
                        size: 28,
                    }),
                ],
                heading: HeadingLevel.HEADING_1,
                spacing: { after: 200 },
            }),
            new Paragraph({
                children: [ new TextRun("Analysis Summary") ],
                heading: HeadingLevel.HEADING_2,
                spacing: { after: 100 },
            }),
            new Paragraph({
                text: result.analysisSummary,
                style: "Normal",
                spacing: { after: 400 },
            }),
            new Paragraph({
                children: [ new TextRun("Detected Manipulation Signatures") ],
                heading: HeadingLevel.HEADING_2,
                spacing: { after: 200 },
            }),
        ];

        let techniqueRows: TableRow[] = [];
        if (result.detectedTechniques.length > 0) {
            techniqueRows.push(
                new TableRow({
                    children: [
                        new TableCell({ children: [new Paragraph({ children: [ new TextRun({ text: "Technique", bold: true })]})] }),
                        new TableCell({ children: [new Paragraph({ children: [ new TextRun({ text: "Likelihood", bold: true })]})] }),
                        new TableCell({ children: [new Paragraph({ children: [ new TextRun({ text: "Evidence", bold: true })]})] }),
                    ],
                })
            );

            result.detectedTechniques.forEach(tech => {
                techniqueRows.push(
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph(tech.technique)] }),
                            new TableCell({ children: [new Paragraph(tech.likelihood)] }),
                            new TableCell({ children: [new Paragraph(tech.evidence)] }),
                        ],
                    })
                );
            });
        } else {
             techniqueRows.push(
                new TableRow({
                    children: [
                        new TableCell({
                            children: [new Paragraph("No significant manipulation signatures detected.")],
                            columnSpan: 3,
                        }),
                    ],
                })
             );
        }

        const techniquesTable = new Table({
            rows: techniqueRows,
            width: {
                size: 100,
                type: WidthType.PERCENTAGE,
            },
        });
        
        const doc = new Document({
            sections: [{
                children: [...sections, techniquesTable],
            }],
        });

        const blob = await Packer.toBlob(doc);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Aegis_Report_${fileName.split('.')[0]}.docx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

    } catch(error) {
        console.error("Error generating DOCX report:", error);
        alert("Could not generate DOCX report. See console for details.");
    }
};
