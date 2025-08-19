# PDF Measure - Narzędzie do mierzenia odległości w dokumentach PDF

Aplikacja webowa pozwalająca na precyzyjne mierzenie odległości między punktami w dokumentach PDF.

## 🌟 Funkcje

- **Ładowanie plików PDF** - Obsługa dokumentów PDF bezpośrednio w przeglądarce
- **Interaktywne pomiary** - Kliknij dwa punkty aby zmierzyć odległość między nimi
- **Różne jednostki** - Pomiary w pikselach, centymetrach, milimetrach lub calach
- **Nawigacja po stronach** - Przeglądanie wielostronicowych dokumentów
- **Zoom** - Powiększanie i pomniejszanie dla precyzyjnych pomiarów
- **Historia pomiarów** - Lista wszystkich wykonanych pomiarów z możliwością usuwania
- **Eksport danych** - Zapisanie pomiarów do pliku JSON
- **Skróty klawiszowe** - Szybka nawigacja i kontrola

## 🚀 Jak używać

### Podstawowe kroki:
1. **Wybierz plik PDF** - Kliknij przycisk "Wybierz plik PDF" i wybierz dokument
2. **Pierwszy punkt** - Kliknij na dokumencie w miejscu pierwszego punktu pomiaru
3. **Drugi punkt** - Kliknij w miejscu drugiego punktu
4. **Wynik** - Odległość zostanie automatycznie obliczona i wyświetlona

### Nawigacja:
- **Strony**: Używaj przycisków "Poprzednia/Następna" lub strzałek na klawiaturze
- **Zoom**: Używaj kontrolek zoom lub przycisków +/- na klawiaturze
- **Reset zoom**: Ctrl + 0

### Zarządzanie pomiarami:
- **Anuluj pomiar**: Naciśnij ESC aby anulować aktualny pomiar
- **Usuń pomiar**: Kliknij ikonę kosza przy konkretnym pomiarze
- **Wyczyść wszystko**: Przycisk "Wyczyść pomiary"
- **Przejdź do pomiaru**: Kliknij na pomiar w liście aby przejść do odpowiedniej strony

### Ustawienia:
- **Jednostki**: Wybierz między px, cm, mm, in
- **DPI**: Ustaw rozdzielczość dla konwersji jednostek (domyślnie 96)

## 🔧 Techniczne szczegóły

### Technologie:
- **HTML5 Canvas** - Renderowanie PDF i rysowanie pomiarów
- **PDF.js** - Biblioteka Mozilla do obsługi plików PDF
- **Vanilla JavaScript** - Bez dodatkowych frameworków
- **CSS3** - Responsywny design z animacjami

### Struktura projektu:
```
pdf-measure/
├── index.html      # Główna strona aplikacji
├── styles.css      # Style CSS
├── script.js       # Logika JavaScript
└── README.md       # Dokumentacja
```

### Wymagania:
- Nowoczesna przeglądarka internetowa (Chrome, Firefox, Safari, Edge)
- Obsługa JavaScript
- Połączenie internetowe (dla załadowania PDF.js z CDN)

## 🎯 Funkcje zaawansowane

### Skróty klawiszowe:
- `←/→` - Poprzednia/następna strona
- `+/-` - Zoom in/out
- `Ctrl+0` - Reset zoomu
- `ESC` - Anuluj aktualny pomiar

### Eksport danych:
Pomiary można wyeksportować do pliku JSON zawierającego:
- Timestamp eksportu
- Ustawienia jednostek i DPI
- Wszystkie pomiary z koordinatami i obliczonymi odległościami

### Responsywność:
Aplikacja automatycznie dostosowuje się do różnych rozmiarów ekranu.

## 🐛 Rozwiązywanie problemów

### Plik PDF się nie ładuje:
- Sprawdź czy plik nie jest uszkodzony
- Upewnij się że masz połączenie internetowe
- Spróbuj z innym plikiem PDF

### Pomiary są nieprecyzyjne:
- Dostosuj ustawienia DPI do twojego dokumentu
- Użyj funkcji zoom dla większej precyzji
- Sprawdź czy dokument nie jest zniekształcony

### Aplikacja działa wolno:
- Spróbuj zmniejszyć zoom
- Zamknij inne karty przeglądarki
- Sprawdź czy PDF nie jest zbyt duży

## 📝 Licencja

Ten projekt jest udostępniony na licencji MIT. Możesz go swobodnie używać, modyfikować i dystrybuować.

## 🤝 Wsparcie

W przypadku problemów lub sugestii, proszę o kontakt lub utworzenie issue w repozytorium projektu.

---

**Miłego mierzenia! 📏**
