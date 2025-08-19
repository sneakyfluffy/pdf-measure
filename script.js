// Konfiguracja PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

class PDFMeasure {
    constructor() {
        this.pdf = null;
        this.currentPage = 1;
        this.totalPages = 0;
        this.scale = 1;
        this.isLoaded = false;
        this.measurements = [];
        this.currentMeasurement = null;
        this.measurementId = 0;
        this.baseViewport = null; // Viewport przy skali 1.0
        
        this.initializeElements();
        this.bindEvents();
        this.showStatus('Gotowy do pracy. Wybierz plik PDF.', 'info');
    }
    
    initializeElements() {
        // Canvas elements
        this.pdfCanvas = document.getElementById('pdfCanvas');
        this.measureCanvas = document.getElementById('measureCanvas');
        this.pdfCtx = this.pdfCanvas.getContext('2d');
        this.measureCtx = this.measureCanvas.getContext('2d');
        
        // Control elements
        this.fileInput = document.getElementById('pdfFile');
        this.prevPageBtn = document.getElementById('prevPage');
        this.nextPageBtn = document.getElementById('nextPage');
        this.pageInfo = document.getElementById('pageInfo');
        this.scaleInput = document.getElementById('scaleInput');
        this.zoomInBtn = document.getElementById('zoomIn');
        this.zoomOutBtn = document.getElementById('zoomOut');
        this.resetZoomBtn = document.getElementById('resetZoom');
        this.clearBtn = document.getElementById('clearMeasurements');
        this.unitSelect = document.getElementById('unitSelect');
        this.dpiInput = document.getElementById('dpiInput');
        
        // Panel elements
        this.pdfContainer = document.getElementById('pdfContainer');
        this.placeholder = this.pdfContainer.querySelector('.placeholder');
        this.pageControls = document.getElementById('pageControls');
        this.scaleControls = document.getElementById('scaleControls');
        this.measurementControls = document.getElementById('measurementControls');
        this.measurementsPanel = document.getElementById('measurementsPanel');
        this.measurementsList = document.getElementById('measurementsList');
        this.status = document.getElementById('status');
    }
    
    bindEvents() {
        // File upload
        this.fileInput.addEventListener('change', (e) => this.loadPDF(e.target.files[0]));
        
        // Page navigation
        this.prevPageBtn.addEventListener('click', () => this.previousPage());
        this.nextPageBtn.addEventListener('click', () => this.nextPage());
        
        // Zoom controls
        this.scaleInput.addEventListener('change', (e) => this.setScale(parseFloat(e.target.value)));
        this.zoomInBtn.addEventListener('click', () => this.zoomIn());
        this.zoomOutBtn.addEventListener('click', () => this.zoomOut());
        this.resetZoomBtn.addEventListener('click', () => this.resetZoom());
        
        // Measurement controls
        this.clearBtn.addEventListener('click', () => this.clearMeasurements());
        this.unitSelect.addEventListener('change', () => this.updateMeasurementDisplays());
        this.dpiInput.addEventListener('change', () => this.updateMeasurementDisplays());
        
        // Canvas click for measurements
        this.pdfCanvas.addEventListener('click', (e) => this.handleCanvasClick(e));
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }
    
    async loadPDF(file) {
        if (!file || file.type !== 'application/pdf') {
            this.showStatus('Proszę wybrać prawidłowy plik PDF.', 'error');
            return;
        }
        
        try {
            this.showStatus('Ładowanie PDF...', 'info');
            
            const arrayBuffer = await file.arrayBuffer();
            this.pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
            this.totalPages = this.pdf.numPages;
            this.currentPage = 1;
            
            await this.renderPage();
            this.showControls();
            this.clearMeasurements();
            
            this.showStatus(`PDF załadowany pomyślnie. ${this.totalPages} stron.`, 'success');
            
        } catch (error) {
            console.error('Błąd ładowania PDF:', error);
            this.showStatus('Błąd podczas ładowania PDF. Sprawdź czy plik nie jest uszkodzony.', 'error');
        }
    }
    
    async renderPage() {
        if (!this.pdf) return;
        
        try {
            const page = await this.pdf.getPage(this.currentPage);
            
            // Zapisz viewport bazowy (skala 1.0) dla przeliczania koordynatów
            this.baseViewport = page.getViewport({ scale: 1.0 });
            
            // Aktualny viewport z aktualną skalą
            const viewport = page.getViewport({ scale: this.scale });
            
            // Ustaw rozmiary canvas
            this.pdfCanvas.width = viewport.width;
            this.pdfCanvas.height = viewport.height;
            this.measureCanvas.width = viewport.width;
            this.measureCanvas.height = viewport.height;
            
            // Renderuj PDF
            await page.render({
                canvasContext: this.pdfCtx,
                viewport: viewport
            }).promise;
            
            // Aktualizuj informacje o stronie
            this.pageInfo.textContent = `Strona ${this.currentPage} z ${this.totalPages}`;
            this.prevPageBtn.disabled = this.currentPage === 1;
            this.nextPageBtn.disabled = this.currentPage === this.totalPages;
            
            // Odśwież pomiary z przeliczeniem koordynatów
            this.redrawMeasurements();
            
            this.isLoaded = true;
            
        } catch (error) {
            console.error('Błąd renderowania strony:', error);
            this.showStatus('Błąd podczas renderowania strony PDF.', 'error');
        }
    }
    
    showControls() {
        this.placeholder.style.display = 'none';
        this.pdfCanvas.style.display = 'block';
        this.measureCanvas.style.display = 'block';
        this.pageControls.style.display = 'flex';
        this.scaleControls.style.display = 'flex';
        this.measurementControls.style.display = 'flex';
        this.measurementsPanel.style.display = 'block';
    }
    
    previousPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.renderPage();
            this.clearCurrentMeasurement();
        }
    }
    
    nextPage() {
        if (this.currentPage < this.totalPages) {
            this.currentPage++;
            this.renderPage();
            this.clearCurrentMeasurement();
        }
    }
    
    setScale(scale) {
        this.scale = Math.max(0.1, Math.min(5, scale));
        this.scaleInput.value = this.scale;
        if (this.isLoaded) {
            this.renderPage();
        }
    }
    
    zoomIn() {
        this.setScale(this.scale + 0.1);
    }
    
    zoomOut() {
        this.setScale(this.scale - 0.1);
    }
    
    resetZoom() {
        this.setScale(1);
    }
    
    handleCanvasClick(event) {
        if (!this.isLoaded || !this.baseViewport) return;
        
        const rect = this.pdfCanvas.getBoundingClientRect();
        const canvasX = event.clientX - rect.left;
        const canvasY = event.clientY - rect.top;
        
        // Przelicz koordynaty canvas na koordynaty PDF (niezależne od skali)
        const pdfX = (canvasX / this.scale);
        const pdfY = (canvasY / this.scale);
        
        if (!this.currentMeasurement) {
            // Pierwszy punkt
            this.currentMeasurement = {
                id: ++this.measurementId,
                page: this.currentPage,
                pdfPoint1: { x: pdfX, y: pdfY }, // Koordynaty PDF
                pdfPoint2: null,
                distance: 0
            };
            this.showStatus('Wybierz drugi punkt aby zmierzyć odległość.', 'info');
        } else {
            // Drugi punkt
            this.currentMeasurement.pdfPoint2 = { x: pdfX, y: pdfY };
            this.currentMeasurement.distance = this.calculatePDFDistance(
                this.currentMeasurement.pdfPoint1,
                this.currentMeasurement.pdfPoint2
            );
            
            this.measurements.push({ ...this.currentMeasurement });
            this.updateMeasurementDisplays();
            this.redrawMeasurements();
            
            this.showStatus(`Pomiar ${this.currentMeasurement.id} zakończony.`, 'success');
            this.currentMeasurement = null;
        }
        
        this.redrawMeasurements();
    }
    
    calculatePDFDistance(point1, point2) {
        const dx = point2.x - point1.x;
        const dy = point2.y - point1.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    // Przelicz koordynaty PDF na koordynaty canvas dla aktualnej skali
    pdfToCanvasCoords(pdfPoint) {
        return {
            x: pdfPoint.x * this.scale,
            y: pdfPoint.y * this.scale
        };
    }
    
    calculateDistance(point1, point2) {
        const dx = point2.x - point1.x;
        const dy = point2.y - point1.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    convertDistance(distanceInPDFUnits) {
        const unit = this.unitSelect.value;
        const dpi = parseInt(this.dpiInput.value);
        
        // PDF.js używa punktów (points) jako podstawową jednostkę
        // 1 punkt = 1/72 cala
        const pointsToInches = distanceInPDFUnits / 72;
        
        switch (unit) {
            case 'px':
                return pointsToInches * dpi;
            case 'in':
                return pointsToInches;
            case 'cm':
                return pointsToInches * 2.54;
            case 'mm':
                return pointsToInches * 25.4;
            default:
                return distanceInPDFUnits;
        }
    }
    
    formatDistance(distance) {
        const unit = this.unitSelect.value;
        const converted = this.convertDistance(distance);
        
        let precision = unit === 'px' ? 0 : 2;
        return `${converted.toFixed(precision)} ${unit}`;
    }
    
    redrawMeasurements() {
        // Wyczyść canvas pomiarów
        this.measureCtx.clearRect(0, 0, this.measureCanvas.width, this.measureCanvas.height);
        
        // Rysuj zakończone pomiary dla aktualnej strony
        this.measurements
            .filter(m => m.page === this.currentPage)
            .forEach(measurement => {
                // Przelicz koordynaty PDF na koordynaty canvas
                const canvasPoint1 = this.pdfToCanvasCoords(measurement.pdfPoint1);
                const canvasPoint2 = measurement.pdfPoint2 ? this.pdfToCanvasCoords(measurement.pdfPoint2) : null;
                
                const canvasMeasurement = {
                    ...measurement,
                    point1: canvasPoint1,
                    point2: canvasPoint2
                };
                
                this.drawMeasurement(canvasMeasurement, '#2196F3', false);
            });
        
        // Rysuj aktualny pomiar
        if (this.currentMeasurement && this.currentMeasurement.page === this.currentPage) {
            const canvasPoint1 = this.pdfToCanvasCoords(this.currentMeasurement.pdfPoint1);
            const canvasPoint2 = this.currentMeasurement.pdfPoint2 ? this.pdfToCanvasCoords(this.currentMeasurement.pdfPoint2) : null;
            
            const canvasMeasurement = {
                ...this.currentMeasurement,
                point1: canvasPoint1,
                point2: canvasPoint2
            };
            
            this.drawMeasurement(canvasMeasurement, '#ff4444', true);
        }
    }
    
    drawMeasurement(measurement, color, isActive) {
        const ctx = this.measureCtx;
        const { point1, point2 } = measurement;
        
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 2;
        
        // Rysuj pierwszy punkt
        ctx.beginPath();
        ctx.arc(point1.x, point1.y, 4, 0, 2 * Math.PI);
        ctx.fill();
        
        // Rysuj linię i drugi punkt jeśli istnieje
        if (point2) {
            // Linia
            ctx.beginPath();
            ctx.moveTo(point1.x, point1.y);
            ctx.lineTo(point2.x, point2.y);
            ctx.stroke();
            
            // Drugi punkt
            ctx.beginPath();
            ctx.arc(point2.x, point2.y, 4, 0, 2 * Math.PI);
            ctx.fill();
            
            // Tekst z odległością
            const midX = (point1.x + point2.x) / 2;
            const midY = (point1.y + point2.y) / 2;
            const distance = this.formatDistance(measurement.distance);
            
            ctx.fillStyle = 'white';
            ctx.fillRect(midX - 40, midY - 12, 80, 24);
            ctx.fillStyle = color;
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(distance, midX, midY + 4);
        }
        
        // Oznacz aktywny pomiar
        if (isActive && point1) {
            ctx.strokeStyle = '#ff4444';
            ctx.lineWidth = 1;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.arc(point1.x, point1.y, 8, 0, 2 * Math.PI);
            ctx.stroke();
            ctx.setLineDash([]);
        }
    }
    
    updateMeasurementDisplays() {
        this.measurementsList.innerHTML = '';
        
        if (this.measurements.length === 0) {
            this.measurementsList.innerHTML = '<p style="color: #666; text-align: center;">Brak pomiarów</p>';
            return;
        }
        
        this.measurements.forEach(measurement => {
            const item = document.createElement('div');
            item.className = 'measurement-item';
            item.innerHTML = `
                <div class="measurement-distance">${this.formatDistance(measurement.distance)}</div>
                <div class="measurement-coords">
                    Pomiar #${measurement.id} - Strona ${measurement.page}<br>
                    Punkt 1: (${Math.round(measurement.pdfPoint1.x)}, ${Math.round(measurement.pdfPoint1.y)})<br>
                    Punkt 2: (${Math.round(measurement.pdfPoint2.x)}, ${Math.round(measurement.pdfPoint2.y)})
                </div>
            `;
            
            // Dodaj możliwość usunięcia pojedynczego pomiaru
            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = '🗑';
            deleteBtn.className = 'btn btn-danger';
            deleteBtn.style.cssText = 'position: absolute; top: 10px; right: 10px; padding: 5px 8px; font-size: 12px;';
            deleteBtn.onclick = () => this.deleteMeasurement(measurement.id);
            
            item.style.position = 'relative';
            item.appendChild(deleteBtn);
            
            // Dodaj możliwość przejścia do strony z pomiarem
            item.onclick = (e) => {
                if (e.target !== deleteBtn) {
                    this.goToMeasurement(measurement);
                }
            };
            item.style.cursor = 'pointer';
            
            this.measurementsList.appendChild(item);
        });
        
        this.redrawMeasurements();
    }
    
    deleteMeasurement(id) {
        this.measurements = this.measurements.filter(m => m.id !== id);
        this.updateMeasurementDisplays();
        this.showStatus(`Pomiar #${id} został usunięty.`, 'info');
    }
    
    goToMeasurement(measurement) {
        if (measurement.page !== this.currentPage) {
            this.currentPage = measurement.page;
            this.renderPage();
        }
        this.showStatus(`Przejście do pomiaru #${measurement.id} na stronie ${measurement.page}.`, 'info');
    }
    
    clearMeasurements() {
        this.measurements = [];
        this.currentMeasurement = null;
        this.measurementId = 0;
        this.updateMeasurementDisplays();
        this.redrawMeasurements();
        this.showStatus('Wszystkie pomiary zostały wyczyszczone.', 'info');
    }
    
    clearCurrentMeasurement() {
        this.currentMeasurement = null;
        this.redrawMeasurements();
    }
    
    handleKeyboard(event) {
        if (!this.isLoaded) return;
        
        switch (event.key) {
            case 'ArrowLeft':
                event.preventDefault();
                this.previousPage();
                break;
            case 'ArrowRight':
                event.preventDefault();
                this.nextPage();
                break;
            case 'Escape':
                this.clearCurrentMeasurement();
                this.showStatus('Aktualny pomiar anulowany.', 'info');
                break;
            case '+':
                event.preventDefault();
                this.zoomIn();
                break;
            case '-':
                event.preventDefault();
                this.zoomOut();
                break;
            case '0':
                if (event.ctrlKey) {
                    event.preventDefault();
                    this.resetZoom();
                }
                break;
        }
    }
    
    showStatus(message, type = 'info') {
        this.status.textContent = message;
        this.status.className = `status ${type}`;
        
        // Auto-hide status after 5 seconds for success/info messages
        if (type === 'success' || type === 'info') {
            setTimeout(() => {
                if (this.status.textContent === message) {
                    this.status.textContent = '';
                    this.status.className = 'status';
                }
            }, 5000);
        }
    }
    
    // Metoda do eksportu pomiarów
    exportMeasurements() {
        if (this.measurements.length === 0) {
            this.showStatus('Brak pomiarów do eksportu.', 'error');
            return;
        }
        
        const data = {
            timestamp: new Date().toISOString(),
            unit: this.unitSelect.value,
            dpi: this.dpiInput.value,
            totalPages: this.totalPages,
            measurements: this.measurements.map(m => ({
                id: m.id,
                page: m.page,
                pdfPoint1: m.pdfPoint1,
                pdfPoint2: m.pdfPoint2,
                distance: this.formatDistance(m.distance)
            }))
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pdf-measurements-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        
        this.showStatus('Pomiary zostały wyeksportowane.', 'success');
    }
}

// Inicjalizacja aplikacji po załadowaniu DOM
document.addEventListener('DOMContentLoaded', () => {
    window.pdfMeasure = new PDFMeasure();
    
    // Dodaj przycisk eksportu do panelu kontrolnego
    const exportBtn = document.createElement('button');
    exportBtn.textContent = '💾 Eksportuj pomiary';
    exportBtn.className = 'btn';
    exportBtn.onclick = () => window.pdfMeasure.exportMeasurements();
    document.querySelector('.measurement-controls').appendChild(exportBtn);
    
    console.log('PDF Measure aplikacja została zainicjalizowana.');
});
