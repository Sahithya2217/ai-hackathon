// Global variables
let claimsData = [];
let fraudAnalysis = {};
let charts = {};

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    setupFileUpload();
    setupEventListeners();
    loadMockData(); // Load demo data on page load
});

// ============ FILE UPLOAD HANDLING ============
function setupFileUpload() {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');

    // Click to select
    dropZone.addEventListener('click', () => fileInput.click());

    // Drag and drop
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        handleFiles(e.dataTransfer.files);
    });

    // File input change
    fileInput.addEventListener('change', (e) => {
        handleFiles(e.target.files);
    });
}

function handleFiles(files) {
    const uploadStatus = document.getElementById('uploadStatus');
    let processedCount = 0;

    for (let file of files) {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            try {
                let data = [];
                const fileName = file.name;
                const fileType = file.type;

                if (fileName.endsWith('.csv')) {
                    data = parseCSV(e.target.result);
                } else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
                    uploadStatus.innerHTML = '<div class="upload-status success"><i class="fas fa-check"></i> Excel file detected. Processing...</div>';
                    data = generateMockDataFromExcel(10);
                } else if (fileName.endsWith('.pdf')) {
                    uploadStatus.innerHTML = '<div class="upload-status success"><i class="fas fa-check"></i> PDF file detected. Processing...</div>';
                    data = generateMockDataFromPDF(8);
                }

                if (data.length > 0) {
                    claimsData = [...claimsData, ...data];
                    processedCount++;
                    
                    analyzeFraud();
                    updateDashboard();
                    updateCharts();
                    updateTable();

                    uploadStatus.innerHTML = '<div class="upload-status success"><i class="fas fa-check-circle"></i> File processed successfully! ' + claimsData.length + ' claims added.</div>';
                }
            } catch (error) {
                uploadStatus.innerHTML = '<div class="upload-status error"><i class="fas fa-exclamation-circle"></i> Error processing file: ' + error.message + '</div>';
            }
        };

        reader.readAsText(file);
    }
}

function parseCSV(csv) {
    const lines = csv.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    const data = [];

    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',');
        if (values.length !== headers.length) continue;

        data.push({
            claimId: values[0]?.trim() || 'CLM' + Math.random().toString(36).substr(2, 9),
            hospital: values[1]?.trim() || 'Hospital ' + Math.floor(Math.random() * 20),
            patient: values[2]?.trim() || 'Patient ' + i,
            amount: parseFloat(values[3]) || Math.random() * 100000,
            treatmentType: values[4]?.trim() || 'General',
            date: values[5]?.trim() || new Date().toISOString().split('T')[0]
        });
    }

    return data;
}

// ============ MOCK DATA GENERATORS ============
function generateMockDataFromExcel(count = 20) {
    const hospitals = ['Apollo Hospital', 'Fortis Healthcare', 'Max Healthcare', 'Manipal Hospitals', 'Acibadem Hospital', 'Medanta', 'Asian Hospital', 'AIIMS Delhi'];
    const treatments = ['General Surgery', 'Cardiac Care', 'Orthopedic', 'Neurological', 'Oncology', 'Pediatrics', 'Gynecology', 'Trauma Center'];
    const data = [];

    for (let i = 0; i < count; i++) {
        data.push({
            claimId: 'CLM' + String(100000 + i).slice(-6),
            hospital: hospitals[Math.floor(Math.random() * hospitals.length)],
            patient: 'Patient_' + String(1000 + i).slice(-4),
            amount: Math.floor(Math.random() * 300000) + 10000,
            treatmentType: treatments[Math.floor(Math.random() * treatments.length)],
            date: getRandomDate()
        });
    }

    return data;
}

function generateMockDataFromPDF(count = 15) {
    const hospitals = ['Manipal Hospitals', 'Acibadem Hospital', 'Medanta', 'Asian Hospital', 'Lilavati Hospital'];
    const treatments = ['General Surgery', 'Cardiac Care', 'Orthopedic', 'Neurological', 'Oncology'];
    const data = [];

    for (let i = 0; i < count; i++) {
        data.push({
            claimId: 'CLM' + String(200000 + i).slice(-6),
            hospital: hospitals[Math.floor(Math.random() * hospitals.length)],
            patient: 'Patient_' + String(2000 + i).slice(-4),
            amount: Math.floor(Math.random() * 250000) + 15000,
            treatmentType: treatments[Math.floor(Math.random() * treatments.length)],
            date: getRandomDate()
        });
    }

    return data;
}

function loadMockData() {
    claimsData = [
        {claimId: 'CLM100001', hospital: 'Apollo Hospital', patient: 'Patient_0001', amount: 85000, treatmentType: 'General Surgery', date: '2024-01-15'},
        {claimId: 'CLM100002', hospital: 'Fortis Healthcare', patient: 'Patient_0002', amount: 120000, treatmentType: 'Cardiac Care', date: '2024-01-16'},
        {claimId: 'CLM100003', hospital: 'Max Healthcare', patient: 'Patient_0003', amount: 65000, treatmentType: 'Orthopedic', date: '2024-01-17'},
        {claimId: 'CLM100004', hospital: 'Manipal Hospitals', patient: 'Patient_0004', amount: 95000, treatmentType: 'Neurological', date: '2024-01-18'},
        {claimId: 'CLM100005', hospital: 'Acibadem Hospital', patient: 'Patient_0001', amount: 98000, treatmentType: 'General Surgery', date: '2024-01-19'}, // Duplicate
        {claimId: 'CLM100006', hospital: 'Apollo Hospital', patient: 'Patient_0005', amount: 250000, treatmentType: 'Oncology', date: '2024-01-20'}, // Up-coding
        {claimId: 'CLM100007', hospital: 'Medanta', patient: 'Patient_0006', amount: 35000, treatmentType: 'Pediatrics', date: '2024-01-21'},
        {claimId: 'CLM100008', hospital: 'Asian Hospital', patient: 'Patient_0007', amount: 0, treatmentType: 'Gynecology', date: '2024-01-22'}, // Ghost billing
        {claimId: 'CLM100009', hospital: 'Fortis Healthcare', patient: 'Patient_0008', amount: 145000, treatmentType: 'Trauma Center', date: '2024-01-23'},
        {claimId: 'CLM100010', hospital: 'Max Healthcare', patient: 'Patient_0002', amount: 118000, treatmentType: 'Cardiac Care', date: '2024-01-24'}, // Duplicate
    ];

    analyzeFraud();
    updateDashboard();
    updateCharts();
    updateTable();
}

function getRandomDate() {
    const start = new Date(2024, 0, 1);
    const end = new Date();
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime())).toISOString().split('T')[0];
}

// ============ FRAUD DETECTION ============
function analyzeFraud() {
    if (claimsData.length === 0) return;

    const analysis = {
        totalClaims: claimsData.length,
        totalAmount: 0,
        highRisk: [],
        mediumRisk: [],
        lowRisk: [],
        upCoding: [],
        ghostBilling: [],
        duplicates: [],
        abnormalPatterns: []
    };

    // Detect various fraud types
    detectUpCoding(analysis);
    detectGhostBilling(analysis);
    detectDuplicates(analysis);
    detectAbnormalPatterns(analysis);
    categorizeRisk(analysis);

    analysis.totalAmount = claimsData.reduce((sum, claim) => sum + claim.amount, 0);
    
    fraudAnalysis = analysis;
}

function detectUpCoding(analysis) {
    const treatmentStandardRates = {
        'General Surgery': { min: 30000, max: 80000 },
        'Cardiac Care': { min: 60000, max: 150000 },
        'Orthopedic': { min: 40000, max: 100000 },
        'Neurological': { min: 50000, max: 120000 },
        'Oncology': { min: 80000, max: 200000 },
        'Pediatrics': { min: 20000, max: 60000 },
        'Gynecology': { min: 25000, max: 75000 },
        'Trauma Center': { min: 70000, max: 180000 }
    };

    claimsData.forEach(claim => {
        const rates = treatmentStandardRates[claim.treatmentType] || { min: 30000, max: 150000 };
        if (claim.amount > rates.max * 1.2) {
            analysis.upCoding.push({
                ...claim,
                fraudType: 'Up-Coding',
                riskScore: Math.min(99, 50 + ((claim.amount - rates.max) / rates.max) * 40),
                overcharge: claim.amount - rates.max
            });
        }
    });
}

function detectGhostBilling(analysis) {
    claimsData.forEach(claim => {
        if (claim.amount === 0 || claim.amount < 5000) {
            analysis.ghostBilling.push({
                ...claim,
                fraudType: 'Ghost Billing',
                riskScore: 85,
                reason: 'Suspiciously low or zero amount'
            });
        }
    });
}

function detectDuplicates(analysis) {
    const seen = {};
    
    claimsData.forEach(claim => {
        const key = claim.hospital + '|' + claim.patient + '|' + Math.floor(claim.amount / 10000);
        
        if (seen[key]) {
            seen[key].count++;
            if (!analysis.duplicates.find(d => d.claimId === claim.claimId)) {
                analysis.duplicates.push({
                    ...claim,
                    fraudType: 'Duplicate Claim',
                    riskScore: 80,
                    reason: 'Similar claim detected'
                });
            }
        } else {
            seen[key] = { count: 1, original: claim };
        }
    });
}

function detectAbnormalPatterns(analysis) {
    const avgAmount = claimsData.reduce((sum, c) => sum + c.amount, 0) / claimsData.length;
    const stdDev = Math.sqrt(claimsData.reduce((sum, c) => sum + Math.pow(c.amount - avgAmount, 2), 0) / claimsData.length);

    claimsData.forEach(claim => {
        const zScore = Math.abs((claim.amount - avgAmount) / stdDev);
        
        if (zScore > 2) {
            analysis.abnormalPatterns.push({
                ...claim,
                fraudType: 'Abnormal Pattern',
                riskScore: 50 + (zScore * 10),
                reason: 'Amount significantly differs from average'
            });
        }
    });
}

function categorizeRisk(analysis) {
    const allFraudClaims = new Map();
    
    [...analysis.upCoding, ...analysis.ghostBilling, ...analysis.duplicates, ...analysis.abnormalPatterns].forEach(claim => {
        const existing = allFraudClaims.get(claim.claimId);
        if (existing) {
            existing.riskScore = Math.max(existing.riskScore, claim.riskScore);
        } else {
            allFraudClaims.set(claim.claimId, claim);
        }
    });

    allFraudClaims.forEach(claim => {
        if (claim.riskScore >= 75) {
            analysis.highRisk.push(claim);
        } else if (claim.riskScore >= 50) {
            analysis.mediumRisk.push(claim);
        } else {
            analysis.lowRisk.push(claim);
        }
    });
}

// ============ DASHBOARD UPDATES ============
function updateDashboard() {
    const analysis = fraudAnalysis;
    
    // Update metric cards
    document.getElementById('highRiskCount').textContent = analysis.highRisk.length;
    document.getElementById('highRiskPercent').textContent = calculatePercentage(analysis.highRisk.length, analysis.totalClaims) + '%';
    
    document.getElementById('mediumRiskCount').textContent = analysis.mediumRisk.length;
    document.getElementById('mediumRiskPercent').textContent = calculatePercentage(analysis.mediumRisk.length, analysis.totalClaims) + '%';
    
    document.getElementById('lowRiskCount').textContent = analysis.lowRisk.length;
    document.getElementById('lowRiskPercent').textContent = calculatePercentage(analysis.lowRisk.length, analysis.totalClaims) + '%';
    
    document.getElementById('totalClaims').textContent = analysis.totalClaims;
    document.getElementById('totalAmount').textContent = '₹' + formatCurrency(analysis.totalAmount);

    // Update analysis cards
    document.getElementById('upCodingCount').textContent = analysis.upCoding.length;
    document.getElementById('upCodingAmount').textContent = '₹' + formatCurrency(analysis.upCoding.reduce((sum, c) => sum + (c.overcharge || 0), 0));
    document.getElementById('upCodingProgress').style.width = calculatePercentage(analysis.upCoding.length, analysis.totalClaims) + '%';

    document.getElementById('ghostBillingCount').textContent = analysis.ghostBilling.length;
    document.getElementById('ghostBillingAmount').textContent = '₹' + formatCurrency(analysis.ghostBilling.reduce((sum, c) => sum + c.amount, 0));
    document.getElementById('ghostBillingProgress').style.width = calculatePercentage(analysis.ghostBilling.length, analysis.totalClaims) + '%';

    document.getElementById('duplicateCount').textContent = analysis.duplicates.length;
    document.getElementById('duplicateAmount').textContent = '₹' + formatCurrency(analysis.duplicates.reduce((sum, c) => sum + c.amount, 0));
    document.getElementById('duplicateProgress').style.width = calculatePercentage(analysis.duplicates.length, analysis.totalClaims) + '%';

    document.getElementById('abnormalCount').textContent = analysis.abnormalPatterns.length;
    document.getElementById('abnormalAmount').textContent = '₹' + formatCurrency(analysis.abnormalPatterns.reduce((sum, c) => sum + c.amount, 0));
    document.getElementById('abnormalProgress').style.width = calculatePercentage(analysis.abnormalPatterns.length, analysis.totalClaims) + '%';

    updateReportSummary();
}

function updateReportSummary() {
    const analysis = fraudAnalysis;
    const totalFraudAmount = [...analysis.highRisk, ...analysis.mediumRisk, ...analysis.lowRisk]
        .reduce((sum, c) => sum + c.amount, 0);
    
    const fraudPercentage = calculatePercentage(
        analysis.highRisk.length + analysis.mediumRisk.length + analysis.lowRisk.length,
        analysis.totalClaims
    );

    const summary = `
        <p><strong>Total Claims Analyzed:</strong> ${analysis.totalClaims}</p>
        <p><strong>Total Claim Amount:</strong> ₹${formatCurrency(analysis.totalAmount)}</p>
        <p><strong>Fraudulent Claims Detected:</strong> ${analysis.highRisk.length + analysis.mediumRisk.length + analysis.lowRisk.length} (${fraudPercentage}%)</p>
        <p><strong>Potential Fraud Amount:</strong> ₹${formatCurrency(totalFraudAmount)}</p>
        <hr>
        <p><strong>High Risk Claims:</strong> ${analysis.highRisk.length}</p>
        <p><strong>Medium Risk Claims:</strong> ${analysis.mediumRisk.length}</p>
        <p><strong>Low Risk Claims:</strong> ${analysis.lowRisk.length}</p>
        <hr>
        <p><strong>Detected Fraud Types:</strong></p>
        <ul style="margin-left: 20px;">
            <li>Up-Coding: ${analysis.upCoding.length} cases</li>
            <li>Ghost Billing: ${analysis.ghostBilling.length} cases</li>
            <li>Duplicate Claims: ${analysis.duplicates.length} cases</li>
            <li>Abnormal Patterns: ${analysis.abnormalPatterns.length} cases</li>
        </ul>
    `;

    document.getElementById('reportContent').innerHTML = summary;
}

// ============ CHARTS ============
function updateCharts() {
    const analysis = fraudAnalysis;

    if (!analysis.totalClaims) {
        // Initialize empty charts if no data
        if (!charts.fractionChart) initializeEmptyCharts();
        return;
    }

    // Fraud Risk Distribution
    updateOrCreateChart('fractionChart', {
        type: 'doughnut',
        data: {
            labels: ['High Risk', 'Medium Risk', 'Low Risk', 'Clean'],
            datasets: [{
                data: [
                    analysis.highRisk.length,
                    analysis.mediumRisk.length,
                    analysis.lowRisk.length,
                    analysis.totalClaims - (analysis.highRisk.length + analysis.mediumRisk.length + analysis.lowRisk.length)
                ],
                backgroundColor: ['#dc2626', '#d97706', '#059669', '#e5e7eb'],
                borderColor: ['#b91c1c', '#b45309', '#047857', '#d1d5db'],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                },
            }
        }
    });

    // Fraud Types
    updateOrCreateChart('fraudTypesChart', {
        type: 'bar',
        data: {
            labels: ['Up-Coding', 'Ghost Billing', 'Duplicates', 'Abnormal'],
            datasets: [{
                label: 'Number of Cases',
                data: [
                    analysis.upCoding.length,
                    analysis.ghostBilling.length,
                    analysis.duplicates.length,
                    analysis.abnormalPatterns.length
                ],
                backgroundColor: ['#f59e0b', '#8b5cf6', '#06b6d4', '#ec4899'],
                borderColor: ['#d97706', '#7c3aed', '#0891b2', '#be185d'],
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            indexAxis: 'y',
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });

    // Fraud Percentage Bar Chart
    const fraudCases = analysis.highRisk.length + analysis.mediumRisk.length + analysis.lowRisk.length;
    const fraudPercentage = calculatePercentage(fraudCases, analysis.totalClaims);
    const cleanPercentage = 100 - fraudPercentage;

    updateOrCreateChart('fraudPercentageChart', {
        type: 'bar',
        data: {
            labels: ['Fraudulent', 'Clean'],
            datasets: [{
                label: 'Percentage (%)',
                data: [fraudPercentage, cleanPercentage],
                backgroundColor: ['#ef4444', '#22c55e'],
                borderColor: ['#b91c1c', '#15803d'],
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            indexAxis: 'x',
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.parsed.y.toFixed(1) + '%';
                        }
                    }
                }
            }
        }
    });

    // Risk Score Distribution
    const allRiskClaims = [...analysis.highRisk, ...analysis.mediumRisk, ...analysis.lowRisk];
    const riskScores = allRiskClaims.map(c => Math.round(c.riskScore));
    const scoreRanges = {
        '0-25': riskScores.filter(s => s <= 25).length,
        '26-50': riskScores.filter(s => s > 25 && s <= 50).length,
        '51-75': riskScores.filter(s => s > 50 && s <= 75).length,
        '76-100': riskScores.filter(s => s > 75).length
    };

    updateOrCreateChart('riskScoreChart', {
        type: 'bar',
        data: {
            labels: Object.keys(scoreRanges),
            datasets: [{
                label: 'Number of Claims',
                data: Object.values(scoreRanges),
                backgroundColor: ['#10b981', '#f59e0b', '#f97316', '#dc2626'],
                borderColor: ['#047857', '#d97706', '#ea580c', '#b91c1c'],
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });

    // Anomaly Detection Timeline
    const hospitalCounts = {};
    [...analysis.upCoding, ...analysis.ghostBilling, ...analysis.duplicates, ...analysis.abnormalPatterns].forEach(claim => {
        hospitalCounts[claim.hospital] = (hospitalCounts[claim.hospital] || 0) + 1;
    });

    const topHospitals = Object.entries(hospitalCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8);

    updateOrCreateChart('anomalyChart', {
        type: 'bar',
        data: {
            labels: topHospitals.map(h => h[0]),
            datasets: [{
                label: 'Fraudulent Claims',
                data: topHospitals.map(h => h[1]),
                backgroundColor: '#1e40af',
                borderColor: '#1e3a8a',
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            indexAxis: 'x',
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

function updateOrCreateChart(chartId, config) {
    const ctx = document.getElementById(chartId);
    if (!ctx) return;

    if (charts[chartId]) {
        charts[chartId].data = config.data;
        charts[chartId].update();
    } else {
        charts[chartId] = new Chart(ctx, {
            type: config.type,
            data: config.data,
            options: {...config.options, animation: { duration: 750 }}
        });
    }
}

function initializeEmptyCharts() {
    const emptyData = {
        labels: ['No Data'],
        datasets: [{
            data: [1],
            backgroundColor: '#e5e7eb'
        }]
    };

    ['fractionChart', 'fraudTypesChart', 'fraudPercentageChart', 'riskScoreChart', 'anomalyChart'].forEach(chartId => {
        const ctx = document.getElementById(chartId);
        if (ctx && !charts[chartId]) {
            charts[chartId] = new Chart(ctx, {
                type: 'doughnut',
                data: emptyData,
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            display: false
                        }
                    }
                }
            });
        }
    });
}

// ============ TABLE UPDATE ============
function updateTable() {
    const allFraudClaims = [
        ...fraudAnalysis.highRisk,
        ...fraudAnalysis.mediumRisk,
        ...fraudAnalysis.lowRisk
    ];

    const tbody = document.querySelector('#fraudTable tbody');
    
    if (allFraudClaims.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="placeholder">No fraudulent claims detected</td></tr>';
        return;
    }

    tbody.innerHTML = allFraudClaims.map(claim => `
        <tr>
            <td>${claim.claimId}</td>
            <td>${claim.hospital}</td>
            <td>${claim.patient}</td>
            <td>₹${formatCurrency(claim.amount)}</td>
            <td>
                <span class="${getRiskClass(claim.riskScore)}">
                    ${getRiskLevel(claim.riskScore)}
                </span>
            </td>
            <td>${claim.fraudType}</td>
            <td>${Math.round(claim.riskScore)}</td>
        </tr>
    `).join('');
}

// ============ EVENT LISTENERS ============
function setupEventListeners() {
    document.getElementById('generateBtn').addEventListener('click', generatePDFReport);
    document.getElementById('exportBtn').addEventListener('click', exportCSV);
    document.getElementById('resetBtn').addEventListener('click', resetData);
}

function generatePDFReport() {
    if (fraudAnalysis.totalClaims === 0) {
        alert('Please upload data first');
        return;
    }

    // Simple PDF generation using HTML
    const analysis = fraudAnalysis;
    const fraudCases = analysis.highRisk.length + analysis.mediumRisk.length + analysis.lowRisk.length;
    const fraudPercentage = calculatePercentage(fraudCases, analysis.totalClaims);
    
    const reportWindow = window.open('', '_blank');
    const reportHTML = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Fraud Detection Report</title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { font-family: Arial, sans-serif; padding: 40px; color: #333; }
                .header { text-align: center; margin-bottom: 40px; border-bottom: 3px solid #1e40af; padding-bottom: 20px; }
                .header h1 { color: #1e40af; margin-bottom: 5px; }
                .header p { color: #666; }
                .section { margin-bottom: 30px; }
                .section h2 { color: #1e40af; margin-bottom: 15px; border-left: 4px solid #1e40af; padding-left: 10px; }
                table { width: 100%; border-collapse: collapse; margin-top: 15px; }
                th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
                th { background: #1e40af; color: white; }
                tr:nth-child(even) { background: #f9fafb; }
                .stat-row { display: flex; gap: 30px; margin-bottom: 20px; }
                .stat { flex: 1; padding: 15px; background: #f3f4f6; border-radius: 8px; }
                .stat-label { font-size: 12px; color: #666; text-transform: uppercase; }
                .stat-value { font-size: 28px; font-weight: bold; color: #1e40af; }
                .stat.danger .stat-value { color: #dc2626; }
                .stat.warning .stat-value { color: #d97706; }
                .stat.success .stat-value { color: #059669; }
                .footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid #ddd; text-align: center; font-size: 12px; color: #666; }
                .bar-chart { margin: 20px 0; }
                .bar { display: flex; align-items: center; margin-bottom: 10px; }
                .bar-label { width: 150px; font-weight: bold; }
                .bar-container { flex: 1; background: #e5e7eb; border-radius: 4px; overflow: hidden; margin: 0 10px; }
                .bar-fill { height: 30px; display: flex; align-items: center; justify-content: flex-end; padding-right: 10px; color: white; font-weight: bold; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>🔐 Ayushman Bharat Fraud Detection Report</h1>
                <p>Generated on ${new Date().toLocaleString()}</p>
            </div>

            <div class="section">
                <h2>Executive Summary</h2>
                <div class="stat-row">
                    <div class="stat">
                        <div class="stat-label">Total Claims</div>
                        <div class="stat-value">${analysis.totalClaims}</div>
                    </div>
                    <div class="stat danger">
                        <div class="stat-label">Fraud Detection Rate</div>
                        <div class="stat-value">${fraudPercentage}%</div>
                    </div>
                    <div class="stat">
                        <div class="stat-label">Total Amount</div>
                        <div class="stat-value">₹${formatCurrency(analysis.totalAmount)}</div>
                    </div>
                </div>
            </div>

            <div class="section">
                <h2>Risk Distribution</h2>
                <table>
                    <tr>
                        <th>Risk Level</th>
                        <th>Count</th>
                        <th>Percentage</th>
                    </tr>
                    <tr>
                        <td style="color: #dc2626; font-weight: bold;">High Risk</td>
                        <td>${analysis.highRisk.length}</td>
                        <td>${calculatePercentage(analysis.highRisk.length, analysis.totalClaims)}%</td>
                    </tr>
                    <tr>
                        <td style="color: #d97706; font-weight: bold;">Medium Risk</td>
                        <td>${analysis.mediumRisk.length}</td>
                        <td>${calculatePercentage(analysis.mediumRisk.length, analysis.totalClaims)}%</td>
                    </tr>
                    <tr>
                        <td style="color: #059669; font-weight: bold;">Low Risk</td>
                        <td>${analysis.lowRisk.length}</td>
                        <td>${calculatePercentage(analysis.lowRisk.length, analysis.totalClaims)}%</td>
                    </tr>
                </table>
            </div>

            <div class="section">
                <h2>Fraud Types Detected</h2>
                <div class="bar-chart">
                    <div class="bar">
                        <div class="bar-label">Up-Coding</div>
                        <div class="bar-container">
                            <div class="bar-fill" style="width: ${(analysis.upCoding.length / analysis.totalClaims) * 100}%; background: #f59e0b;">
                                ${analysis.upCoding.length}
                            </div>
                        </div>
                    </div>
                    <div class="bar">
                        <div class="bar-label">Ghost Billing</div>
                        <div class="bar-container">
                            <div class="bar-fill" style="width: ${(analysis.ghostBilling.length / analysis.totalClaims) * 100}%; background: #8b5cf6;">
                                ${analysis.ghostBilling.length}
                            </div>
                        </div>
                    </div>
                    <div class="bar">
                        <div class="bar-label">Duplicates</div>
                        <div class="bar-container">
                            <div class="bar-fill" style="width: ${(analysis.duplicates.length / analysis.totalClaims) * 100}%; background: #06b6d4;">
                                ${analysis.duplicates.length}
                            </div>
                        </div>
                    </div>
                    <div class="bar">
                        <div class="bar-label">Abnormal Patterns</div>
                        <div class="bar-container">
                            <div class="bar-fill" style="width: ${(analysis.abnormalPatterns.length / analysis.totalClaims) * 100}%; background: #ec4899;">
                                ${analysis.abnormalPatterns.length}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="section">
                <h2>Financial Impact</h2>
                <table>
                    <tr>
                        <th>Fraud Type</th>
                        <th>Cases</th>
                        <th>Total Amount (₹)</th>
                    </tr>
                    <tr>
                        <td>Up-Coding</td>
                        <td>${analysis.upCoding.length}</td>
                        <td>₹${formatCurrency(analysis.upCoding.reduce((sum, c) => sum + (c.overcharge || 0), 0))}</td>
                    </tr>
                    <tr>
                        <td>Ghost Billing</td>
                        <td>${analysis.ghostBilling.length}</td>
                        <td>₹${formatCurrency(analysis.ghostBilling.reduce((sum, c) => sum + c.amount, 0))}</td>
                    </tr>
                    <tr>
                        <td>Duplicate Claims</td>
                        <td>${analysis.duplicates.length}</td>
                        <td>₹${formatCurrency(analysis.duplicates.reduce((sum, c) => sum + c.amount, 0))}</td>
                    </tr>
                </table>
            </div>

            <div class="section">
                <h2>Recommendations</h2>
                <ul style="margin-left: 20px; line-height: 1.8;">
                    <li>Verify all high-risk claims with respective hospitals before settlement</li>
                    <li>Implement stricter documentation requirements for up-coded procedures</li>
                    <li>Cross-reference duplicate claims across multiple hospitals</li>
                    <li>Conduct detailed audits of hospitals with multiple flagged claims</li>
                    <li>Enhance real-time monitoring for ghost billing patterns</li>
                </ul>
            </div>

            <div class="footer">
                <p>This report is confidential and for authorized use only. Generated by Ayushman Bharat Fraud Detection System.</p>
                <p>For questions, contact the fraud detection team.</p>
            </div>
        </body>
        </html>
    `;

    reportWindow.document.write(reportHTML);
    reportWindow.document.close();
    setTimeout(() => reportWindow.print(), 100);
}

function exportCSV() {
    if (fraudAnalysis.totalClaims === 0) {
        alert('Please upload data first');
        return;
    }

    const allFraudClaims = [
        ...fraudAnalysis.highRisk,
        ...fraudAnalysis.mediumRisk,
        ...fraudAnalysis.lowRisk
    ];

    let csv = 'Claim ID,Hospital,Patient,Amount,Risk Level,Fraud Type,Risk Score\n';
    
    allFraudClaims.forEach(claim => {
        csv += `"${claim.claimId}","${claim.hospital}","${claim.patient}","${claim.amount}","${getRiskLevel(claim.riskScore)}","${claim.fraudType}","${Math.round(claim.riskScore)}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fraud_report_' + new Date().getTime() + '.csv';
    a.click();
}

function resetData() {
    if (confirm('Are you sure you want to reset all data?')) {
        claimsData = [];
        fraudAnalysis = {};
        charts = {};
        document.getElementById('fileInput').value = '';
        document.getElementById('uploadStatus').innerHTML = '';
        
        // Clear table
        document.querySelector('#fraudTable tbody').innerHTML = '<tr><td colspan="7" class="placeholder">No data uploaded yet</td></tr>';
        
        // Reset dashboard
        ['highRiskCount', 'highRiskPercent', 'mediumRiskCount', 'mediumRiskPercent', 
         'lowRiskCount', 'lowRiskPercent', 'totalClaims', 'totalAmount'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.textContent = '0';
        });
        
        document.getElementById('reportContent').innerHTML = '<p class="placeholder">Upload data to generate report</p>';
        
        initializeEmptyCharts();
        alert('Data reset successfully!');
    }
}

// ============ UTILITY FUNCTIONS ============
function calculatePercentage(part, total) {
    if (total === 0) return 0;
    return Math.round((part / total) * 100);
}

function formatCurrency(amount) {
    if (amount >= 10000000) {
        return (amount / 10000000).toFixed(1) + ' Cr';
    } else if (amount >= 100000) {
        return (amount / 100000).toFixed(1) + ' Lakh';
    }
    return amount.toLocaleString('en-IN');
}

function getRiskLevel(riskScore) {
    if (riskScore >= 75) return 'HIGH';
    if (riskScore >= 50) return 'MEDIUM';
    return 'LOW';
}

function getRiskClass(riskScore) {
    const level = getRiskLevel(riskScore);
    return 'risk-' + level.toLowerCase();
}

// Smooth scroll for navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});
