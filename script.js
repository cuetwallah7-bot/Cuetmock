// Main Configuration
const API_URL = 'https://script.google.com/macros/s/AKfycbwW7S6HHnIHlufJEkMc0eG5bdvzRl8fo21EvhyMFORbvLuBm4r-NMVYs8Sb8vdwG39J/exec';

// Common Functions
class MockTestApp {
    // Initialize the application
    static async initialize() {
        try {
            // Check if backend is accessible
            const response = await fetch(API_URL + '?action=getStatistics');
            const data = await response.json();
            
            if (!data.success) {
                console.warn('Backend connectivity issue detected');
            }
            
            // Set up service worker for offline support
            this.setupServiceWorker();
            
            return true;
        } catch (error) {
            console.error('Initialization error:', error);
            return false;
        }
    }

    // Setup service worker for offline support
    static setupServiceWorker() {
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                navigator.serviceWorker.register('/sw.js').catch(error => {
                    console.log('ServiceWorker registration failed:', error);
                });
            });
        }
    }

    // API call wrapper
    static async apiCall(action, data = null) {
        const url = new URL(API_URL);
        url.searchParams.append('action', action);
        
        const options = {
            method: data ? 'POST' : 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        };
        
        if (data) {
            options.body = JSON.stringify(data);
        }
        
        try {
            const response = await fetch(url.toString(), options);
            return await response.json();
        } catch (error) {
            console.error(`API call error (${action}):`, error);
            throw error;
        }
    }

    // Candidate management
    static getCandidate() {
        return {
            id: localStorage.getItem('candidateId'),
            name: localStorage.getItem('candidateName'),
            email: localStorage.getItem('candidateEmail'),
            phone: localStorage.getItem('candidatePhone')
        };
    }

    static setCandidate(candidate) {
        localStorage.setItem('candidateId', candidate.id);
        localStorage.setItem('candidateName', candidate.name);
        localStorage.setItem('candidateEmail', candidate.email);
        localStorage.setItem('candidatePhone', candidate.phone);
    }

    static clearCandidate() {
        localStorage.removeItem('candidateId');
        localStorage.removeItem('candidateName');
        localStorage.removeItem('candidateEmail');
        localStorage.removeItem('candidatePhone');
        localStorage.removeItem('lastResult');
    }

    // Test management
    static getTestData() {
        return {
            testId: localStorage.getItem('testId'),
            questions: JSON.parse(localStorage.getItem('questions') || '[]'),
            answers: JSON.parse(localStorage.getItem('testAnswers') || '{}'),
            marked: JSON.parse(localStorage.getItem('markedQuestions') || '[]'),
            startTime: localStorage.getItem('testStartTime'),
            duration: localStorage.getItem('testDuration')
        };
    }

    static clearTestData() {
        localStorage.removeItem('testId');
        localStorage.removeItem('questions');
        localStorage.removeItem('testAnswers');
        localStorage.removeItem('markedQuestions');
        localStorage.removeItem('testStartTime');
        localStorage.removeItem('testDuration');
        localStorage.removeItem('timeLeft');
        localStorage.removeItem('currentQuestion');
    }

    // Time formatting
    static formatTime(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        
        return `${hours.toString().padStart(2, '0')}:` +
               `${minutes.toString().padStart(2, '0')}:` +
               `${secs.toString().padStart(2, '0')}`;
    }

    static formatDate(date) {
        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    }

    static formatDateTime(date) {
        return new Date(date).toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    // Validation
    static validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    static validatePhone(phone) {
        const re = /^[0-9]{10}$/;
        return re.test(phone);
    }

    // Local storage management
    static saveToLocalStorage(key, value) {
        try {
            const serialized = JSON.stringify(value);
            localStorage.setItem(key, serialized);
            return true;
        } catch (error) {
            console.error('Error saving to localStorage:', error);
            return false;
        }
    }

    static loadFromLocalStorage(key) {
        try {
            const serialized = localStorage.getItem(key);
            return serialized ? JSON.parse(serialized) : null;
        } catch (error) {
            console.error('Error loading from localStorage:', error);
            return null;
        }
    }

    // Navigation
    static navigateTo(page) {
        window.location.href = page;
    }

    static goBack() {
        window.history.back();
    }

    // Notifications
    static showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    static getNotificationIcon(type) {
        const icons = {
            'success': 'check-circle',
            'error': 'exclamation-circle',
            'warning': 'exclamation-triangle',
            'info': 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    // Statistics calculation
    static calculatePercentile(score, scores) {
        if (!scores || scores.length === 0) return 0;
        
        const sortedScores = [...scores].sort((a, b) => b - a);
        const rank = sortedScores.indexOf(score) + 1;
        return ((scores.length - rank) / scores.length) * 100;
    }

    static calculateAccuracy(correct, total) {
        return total > 0 ? Math.round((correct / total) * 100) : 0;
    }

    // Download utilities
    static downloadCSV(data, filename) {
        const csv = this.convertToCSV(data);
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    }

    static convertToCSV(data) {
        const headers = Object.keys(data[0]);
        const rows = data.map(row => 
            headers.map(header => JSON.stringify(row[header])).join(',')
        );
        return [headers.join(','), ...rows].join('\n');
    }

    // Test timer
    static createTimer(duration, onTick, onComplete) {
        let remaining = duration;
        let intervalId = null;
        
        const tick = () => {
            if (remaining <= 0) {
                clearInterval(intervalId);
                if (onComplete) onComplete();
                return;
            }
            
            remaining--;
            if (onTick) onTick(remaining);
        };
        
        intervalId = setInterval(tick, 1000);
        
        return {
            stop: () => {
                clearInterval(intervalId);
            },
            getRemaining: () => remaining,
            setRemaining: (seconds) => {
                remaining = seconds;
            }
        };
    }

    // Question navigation
    static getQuestionNavigation(questions, currentIndex) {
        return {
            hasPrevious: currentIndex > 0,
            hasNext: currentIndex < questions.length - 1,
            total: questions.length,
            current: currentIndex + 1,
            previousIndex: Math.max(0, currentIndex - 1),
            nextIndex: Math.min(questions.length - 1, currentIndex + 1)
        };
    }

    // Marking scheme calculation
    static calculateScore(answers, questions) {
        let correct = 0;
        let incorrect = 0;
        let score = 0;
        
        questions.forEach(question => {
            const userAnswer = answers[question.questionId];
            
            if (!userAnswer) {
                return; // unanswered
            }
            
            if (userAnswer == question.correctAnswer) {
                correct++;
                score += 5; // +5 for correct
            } else {
                incorrect++;
                score -= 1; // -1 for incorrect
            }
        });
        
        return {
            correct,
            incorrect,
            unanswered: questions.length - correct - incorrect,
            score
        };
    }

    // Subject categorization
    static categorizeQuestions(questions) {
        const categories = {};
        
        questions.forEach((question, index) => {
            const subject = question.subject;
            if (!categories[subject]) {
                categories[subject] = [];
            }
            categories[subject].push({
                index,
                question
            });
        });
        
        return categories;
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', async () => {
    try {
        await MockTestApp.initialize();
        
        // Add notification styles
        const style = document.createElement('style');
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 20px;
                border-radius: 4px;
                color: white;
                display: flex;
                align-items: center;
                justify-content: space-between;
                min-width: 300px;
                max-width: 400px;
                z-index: 10000;
                animation: slideIn 0.3s ease;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            }
            
            .notification-success { background: #4CAF50; }
            .notification-error { background: #F44336; }
            .notification-warning { background: #FF9800; }
            .notification-info { background: #2196F3; }
            
            .notification-content {
                display: flex;
                align-items: center;
                gap: 10px;
                flex: 1;
            }
            
            .notification-close {
                background: none;
                border: none;
                color: white;
                cursor: pointer;
                padding: 0;
                margin-left: 10px;
            }
            
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
        
    } catch (error) {
        console.error('Failed to initialize application:', error);
    }
});

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MockTestApp;
}