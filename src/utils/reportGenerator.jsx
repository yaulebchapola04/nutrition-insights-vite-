import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const generateNutritionReport = async (country, region, data, vulnerabilityAnalysis, simulationResults = null) => {
  try {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    let yPosition = 20;

    // 1. Title Page
    doc.setFontSize(26);
    doc.setTextColor(41, 128, 185); // Blue title
    doc.setFont(undefined, 'bold');
    doc.text('DERPIn Nutrition Intelligence Report', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 12;

    doc.setFontSize(16);
    doc.setTextColor(44, 62, 80); // Dark grey
    doc.setFont(undefined, 'normal');
    doc.text(`Country: ${country}`, pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 8;
    doc.text(`Region: ${region}`, pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 8;
    doc.text(`Date: ${new Date().toLocaleDateString()}`, pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 25;

    // 2. Executive Summary
    doc.setFontSize(18);
    doc.setTextColor(52, 73, 94);
    doc.setFont(undefined, 'bold');
    doc.text('Executive Summary', margin, yPosition);
    yPosition += 10;

    doc.setFontSize(12);
    doc.setFont(undefined, 'normal');
    const summaryText = `This report provides an analysis of nutrient adequacy and vulnerability patterns in ${region !== 'All Regions' ? region + ', ' : ''}${country}. Based on data from the DERPIn initiative, it identifies key areas of concern and provides evidence-based recommendations for policy interventions.`;
    doc.setTextColor(33, 33, 33);
    doc.text(summaryText, margin, yPosition, { maxWidth: pageWidth - 2 * margin });
    yPosition += 30;
    // 3. Key Findings - Summary (Redesigned)
        doc.setFontSize(16);
        doc.setFont(undefined, 'bold');
        doc.setTextColor(41, 128, 185);
        doc.text('Key Findings', margin, yPosition);
        yPosition += 12;

        if (vulnerabilityAnalysis) {
        const topGroup = vulnerabilityAnalysis.priorityGroups[0];
        const topNutrient = vulnerabilityAnalysis.criticalNutrients[0];
        const topRegion = vulnerabilityAnalysis.priorityRegions[0];

        const boxWidth = pageWidth - 2 * margin;
        let boxY = yPosition;
        let contentY = boxY + 8;
        const lineSpacing = 8;
        const labelWidth = 60; // fixed width for labels
        const valueStartX = margin + labelWidth + 5;

        // Draw rounded rectangle
        doc.setDrawColor(41, 128, 185);
        doc.setLineWidth(0.8);

        const drawRow = (label, value) => {
            doc.setFont(undefined, 'bold');
            doc.text(`${label}:`, margin + 5, contentY);
            doc.setFont(undefined, 'normal');
            doc.text(value, valueStartX, contentY);
            contentY += lineSpacing;
        };

        drawRow('Most Vulnerable Group', topGroup.group);
        drawRow('Average Adequacy', `${(topGroup.avgAdequacy * 100).toFixed(1)}%`);
        drawRow('Risk Score', `${(topGroup.riskScore * 100).toFixed(0)}/100`);
        contentY += 3; // extra spacing

        drawRow('Most Critical Nutrient', topNutrient.nutrient);
        drawRow('Average Adequacy', `${(topNutrient.avgAdequacy * 100).toFixed(1)}%`);
        drawRow('Affected Groups', `${topNutrient.affectedGroups}`);
        contentY += 3;

        if (topRegion && region === 'All Regions') {
            drawRow('Highest Risk Region', topRegion.region);
            drawRow('Average Adequacy', `${(topRegion.avgAdequacy * 100).toFixed(1)}%`);
            drawRow('Risk Score', `${(topRegion.riskScore * 100).toFixed(0)}/100`);
        }

        const boxHeight = contentY - boxY + 5;
        doc.roundedRect(margin, boxY, boxWidth, boxHeight, 3, 3); // redraw with proper height
        yPosition = boxY + boxHeight + 10;
        }


    // 4. Nutrient Data Table
    doc.setFontSize(16);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(41, 128, 185);
    doc.text('Nutrient Adequacy Details', margin, yPosition);
    yPosition += 10;

    autoTable(doc, {
      head: [['Nutrient', 'Group', 'Region', 'Adequacy', 'Status']],
      body: data.map(item => [
        item.nutrient,
        item.group,
        item.region,
        `${(item.adequacy * 100).toFixed(1)}%`,
        item.adequacy >= 0.8 ? 'Good' : item.adequacy >= 0.6 ? 'Moderate' : 'Poor'
      ]),
      startY: yPosition,
      styles: { fontSize: 10, cellPadding: 3 },
      headStyles: { fillColor: [41, 128, 185], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [245, 245, 245] },
      theme: 'grid',
    });

    const finalY = doc.lastAutoTable.finalY + 10;

    // 5. Policy Recommendations
    doc.setFontSize(16);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(41, 128, 185);
    doc.text('Policy Recommendations', margin, finalY);

    if (vulnerabilityAnalysis && vulnerabilityAnalysis.interventionRecommendations) {
      let currentY = finalY + 10;
      vulnerabilityAnalysis.interventionRecommendations.forEach((rec, idx) => {
        if (currentY > pageHeight - 50) {
          doc.addPage();
          currentY = 20;
        }

        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.setTextColor(52, 73, 94);
        doc.text(`${idx + 1}. ${rec.intervention}`, margin, currentY);
        currentY += 7;

        doc.setFont(undefined, 'normal');
        doc.setTextColor(33, 33, 33);
        doc.text(`Target: ${rec.target}`, margin + 5, currentY);
        currentY += 5;
        doc.text(`Expected Impact: ${rec.expectedImpact}`, margin + 5, currentY);
        currentY += 5;
        doc.text(`Timeline: ${rec.timeframe}`, margin + 5, currentY);
        currentY += 5;
        doc.text(`Priority: ${rec.priority.toUpperCase()}`, margin + 5, currentY);
        currentY += 10;

        // subtle separator
        doc.setDrawColor(220, 220, 220);
        doc.setLineWidth(0.3);
        doc.line(margin, currentY, pageWidth - margin, currentY);
        currentY += 5;
      });
    }

    // Footer
    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Page ${i} of ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
      doc.text('Generated by DERPIn Nutrition Intelligence Platform', margin, pageHeight - 10);
    }

    doc.save(`DERPIn_Report_${country}_${region}_${new Date().toISOString().slice(0, 10)}.pdf`);
  } catch (error) {
    console.error('Error generating PDF report:', error);
    throw error;
  }
};
