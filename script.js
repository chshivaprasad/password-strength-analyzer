// Password Security Analyzer Pro - Main JavaScript

class PasswordAnalyzer {
    constructor() {
        this.commonPasswords = [
            'password', '123456', '123456789', 'qwerty', 'abc123', 'password123',
            'admin', 'letmein', 'welcome', 'monkey', 'dragon', 'master', 'hello',
            'freedom', 'whatever', 'qazwsx', 'trustno1', 'jordan', 'harley',
            'rangers', 'iwantu', 'jennifer', 'hunter', 'buster', 'soccer',
            'baseball', 'tiger', 'charlie', 'golf', 'killer', 'swimming',
            'superman', 'batman', 'ironman', 'spiderman', 'captain', 'america'
        ];
        
        this.keyboardPatterns = [
            'qwerty', 'asdfgh', 'zxcvbn', '123456', '654321', 'qazwsx',
            'edcrfv', 'tgbyhn', 'yuiop', 'hjkl', 'mnbvcx', 'lkjhgf',
            'poiuyt', 'rewq', 'asdf', 'zxcv', 'qwer', 'tyui', 'ghjk',
            'bnm', 'qaz', 'wsx', 'edc', 'rfv', 'tgb', 'yhn', 'ujm'
        ];
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.initializeUI();
    }

    bindEvents() {
        const passwordInput = document.getElementById('password-input');
        const togglePassword = document.getElementById('toggle-password');
        const generateBtn = document.getElementById('generate-password');
        const lengthSlider = document.getElementById('password-length');

        if (passwordInput) {
            passwordInput.addEventListener('input', (e) => this.analyzePassword(e.target.value));
        }

        if (togglePassword) {
            togglePassword.addEventListener('click', () => this.togglePasswordVisibility());
        }

        if (generateBtn) {
            generateBtn.addEventListener('click', () => this.generatePassword());
        }

        if (lengthSlider) {
            lengthSlider.addEventListener('input', (e) => {
                document.getElementById('length-value').textContent = e.target.value;
            });
        }
    }

    initializeUI() {
        this.updateRequirements([]);
        this.updateStrengthMeter(0, 'Very Weak');
        this.updateAnalysis({ crackTime: 'Instant', entropy: '0 bits', commonality: 'Unknown' });
        this.clearSuggestions();
    }

    analyzePassword(password) {
        if (!password) {
            this.resetUI();
            return;
        }

        const analysis = this.performAnalysis(password);
        const requirements = this.checkRequirements(password);
        const suggestions = this.generateSuggestions(password, analysis, requirements);

        this.updateRequirements(requirements);
        this.updateStrengthMeter(analysis.score, analysis.label);
        this.updateAnalysis(analysis);
        this.updateSuggestions(suggestions);
    }

    performAnalysis(password) {
        const length = password.length;
        const hasUppercase = /[A-Z]/.test(password);
        const hasLowercase = /[a-z]/.test(password);
        const hasNumbers = /[0-9]/.test(password);
        const hasSpecial = /[^A-Za-z0-9]/.test(password);
        const isCommon = this.commonPasswords.includes(password.toLowerCase());
        const hasPattern = this.keyboardPatterns.some(pattern => 
            password.toLowerCase().includes(pattern) || 
            password.toLowerCase().includes(pattern.split('').reverse().join(''))
        );

        // Calculate entropy
        const charset = this.calculateCharset(password);
        const entropy = Math.log2(Math.pow(charset, length));

        // Calculate crack time (simplified)
        const crackTime = this.estimateCrackTime(entropy, length);

        // Calculate score
        let score = 0;
        if (length >= 8) score += 10;
        if (length >= 12) score += 10;
        if (length >= 16) score += 10;
        if (hasUppercase) score += 15;
        if (hasLowercase) score += 15;
        if (hasNumbers) score += 15;
        if (hasSpecial) score += 15;
        if (!isCommon) score += 10;
        if (!hasPattern) score += 10;

        // Determine label
        let label = 'Very Weak';
        if (score >= 80) label = 'Very Strong';
        else if (score >= 60) label = 'Strong';
        else if (score >= 40) label = 'Good';
        else if (score >= 20) label = 'Fair';
        else if (score >= 10) label = 'Weak';

        return {
            score: Math.min(score, 100),
            label,
            crackTime,
            entropy: `${Math.round(entropy)} bits`,
            commonality: isCommon ? 'Common Password' : 'Unique',
            length,
            hasUppercase,
            hasLowercase,
            hasNumbers,
            hasSpecial,
            isCommon,
            hasPattern
        };
    }

    calculateCharset(password) {
        let charset = 0;
        if (/[a-z]/.test(password)) charset += 26;
        if (/[A-Z]/.test(password)) charset += 26;
        if (/[0-9]/.test(password)) charset += 10;
        if (/[^A-Za-z0-9]/.test(password)) charset += 32;
        return charset || 1;
    }

    estimateCrackTime(entropy, length) {
        if (entropy < 20) return 'Instant';
        if (entropy < 30) return 'Seconds';
        if (entropy < 40) return 'Minutes';
        if (entropy < 50) return 'Hours';
        if (entropy < 60) return 'Days';
        if (entropy < 70) return 'Years';
        if (entropy < 80) return 'Centuries';
        return 'Millennia';
    }

    checkRequirements(password) {
        return [
            { id: 'length', met: password.length >= 8, text: 'At least 8 characters' },
            { id: 'uppercase', met: /[A-Z]/.test(password), text: 'One uppercase letter' },
            { id: 'lowercase', met: /[a-z]/.test(password), text: 'One lowercase letter' },
            { id: 'number', met: /[0-9]/.test(password), text: 'One number' },
            { id: 'special', met: /[^A-Za-z0-9]/.test(password), text: 'One special character' },
            { id: 'no-common', met: !this.commonPasswords.includes(password.toLowerCase()), text: 'Not a common password' },
            { id: 'no-pattern', met: !this.keyboardPatterns.some(p => password.toLowerCase().includes(p)), text: 'No keyboard patterns' }
        ];
    }

    generateSuggestions(password, analysis, requirements) {
        const suggestions = [];

        if (analysis.length < 8) {
            suggestions.push({
                type: 'critical',
                title: 'Password Too Short',
                message: 'Your password should be at least 8 characters long for basic security.'
            });
        }

        if (analysis.length < 12) {
            suggestions.push({
                type: 'warning',
                title: 'Consider Longer Password',
                message: 'For better security, use 12+ characters. Longer passwords are exponentially harder to crack.'
            });
        }

        if (!analysis.hasUppercase) {
            suggestions.push({
                type: 'warning',
                title: 'Add Uppercase Letters',
                message: 'Include at least one uppercase letter to increase character variety.'
            });
        }

        if (!analysis.hasLowercase) {
            suggestions.push({
                type: 'warning',
                title: 'Add Lowercase Letters',
                message: 'Include at least one lowercase letter to increase character variety.'
            });
        }

        if (!analysis.hasNumbers) {
            suggestions.push({
                type: 'warning',
                title: 'Add Numbers',
                message: 'Include numbers to make your password harder to guess.'
            });
        }

        if (!analysis.hasSpecial) {
            suggestions.push({
                type: 'info',
                title: 'Add Special Characters',
                message: 'Special characters like !@#$%^&* significantly increase password strength.'
            });
        }

        if (analysis.isCommon) {
            suggestions.push({
                type: 'critical',
                title: 'Common Password Detected',
                message: 'This password is commonly used and easily guessable. Choose something unique.'
            });
        }

        if (analysis.hasPattern) {
            suggestions.push({
                type: 'critical',
                title: 'Keyboard Pattern Detected',
                message: 'Avoid keyboard patterns like qwerty or 123456 as they are easily guessable.'
            });
        }

        if (analysis.score >= 80) {
            suggestions.push({
                type: 'info',
                title: 'Excellent Password!',
                message: 'Your password meets all security requirements. Consider using a password manager to store it securely.'
            });
        }

        return suggestions;
    }

    updateRequirements(requirements) {
        const requirementsList = document.getElementById('requirements-list');
        if (!requirementsList) return;

        requirements.forEach(req => {
            const li = requirementsList.querySelector(`[data-requirement="${req.id}"]`);
            if (li) {
                const icon = li.querySelector('i');
                if (req.met) {
                    li.classList.add('valid');
                    icon.className = 'fas fa-check';
                } else {
                    li.classList.remove('valid');
                    icon.className = 'fas fa-times';
                }
            }
        });
    }

    updateStrengthMeter(score, label) {
        const strengthFill = document.getElementById('strength-fill');
        const strengthLabel = document.getElementById('strength-label');
        const strengthScore = document.getElementById('strength-score');

        if (strengthFill) {
            strengthFill.style.width = `${score}%`;
            strengthFill.className = 'strength-fill';
            
            if (score >= 80) strengthFill.classList.add('very-strong');
            else if (score >= 60) strengthFill.classList.add('strong');
            else if (score >= 40) strengthFill.classList.add('good');
            else if (score >= 20) strengthFill.classList.add('fair');
            else if (score >= 10) strengthFill.classList.add('weak');
            else strengthFill.classList.add('very-weak');
        }

        if (strengthLabel) strengthLabel.textContent = label;
        if (strengthScore) strengthScore.textContent = score;
    }

    updateAnalysis(analysis) {
        const crackTimeValue = document.getElementById('crack-time-value');
        const entropyValue = document.getElementById('entropy-value');
        const commonalityValue = document.getElementById('commonality-value');

        if (crackTimeValue) crackTimeValue.textContent = analysis.crackTime;
        if (entropyValue) entropyValue.textContent = analysis.entropy;
        if (commonalityValue) commonalityValue.textContent = analysis.commonality;
    }

    updateSuggestions(suggestions) {
        const suggestionsList = document.getElementById('suggestions-list');
        if (!suggestionsList) return;

        if (suggestions.length === 0) {
            suggestionsList.innerHTML = '<p class="no-suggestions">Enter a password to see recommendations</p>';
            return;
        }

        suggestionsList.innerHTML = suggestions.map(suggestion => `
            <div class="suggestion-item ${suggestion.type} fade-in">
                <i class="fas fa-${this.getSuggestionIcon(suggestion.type)}"></i>
                <div class="suggestion-content">
                    <h5>${suggestion.title}</h5>
                    <p>${suggestion.message}</p>
                </div>
            </div>
        `).join('');
    }

    getSuggestionIcon(type) {
        const icons = {
            critical: 'exclamation-triangle',
            warning: 'exclamation-circle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    clearSuggestions() {
        const suggestionsList = document.getElementById('suggestions-list');
        if (suggestionsList) {
            suggestionsList.innerHTML = '<p class="no-suggestions">Enter a password to see recommendations</p>';
        }
    }

    resetUI() {
        this.initializeUI();
    }

    togglePasswordVisibility() {
        const passwordInput = document.getElementById('password-input');
        const toggleBtn = document.getElementById('toggle-password');
        const icon = toggleBtn.querySelector('i');

        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            icon.className = 'fas fa-eye-slash';
            toggleBtn.setAttribute('aria-label', 'Hide password');
        } else {
            passwordInput.type = 'password';
            icon.className = 'fas fa-eye';
            toggleBtn.setAttribute('aria-label', 'Show password');
        }
    }

    generatePassword() {
        const length = parseInt(document.getElementById('password-length').value);
        const includeUppercase = document.getElementById('include-uppercase').checked;
        const includeLowercase = document.getElementById('include-lowercase').checked;
        const includeNumbers = document.getElementById('include-numbers').checked;
        const includeSymbols = document.getElementById('include-symbols').checked;
        const excludeSimilar = document.getElementById('exclude-similar').checked;

        let charset = '';
        if (includeUppercase) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        if (includeLowercase) charset += 'abcdefghijklmnopqrstuvwxyz';
        if (includeNumbers) charset += '0123456789';
        if (includeSymbols) charset += '!@#$%^&*()_+-=[]{}|;:,.<>?';

        if (excludeSimilar) {
            charset = charset.replace(/[0O1lI]/g, '');
        }

        if (charset === '') {
            alert('Please select at least one character type.');
            return;
        }

        let password = '';
        for (let i = 0; i < length; i++) {
            password += charset.charAt(Math.floor(Math.random() * charset.length));
        }

        const generatedPasswordDiv = document.getElementById('generated-password');
        if (generatedPasswordDiv) {
            generatedPasswordDiv.textContent = password;
            generatedPasswordDiv.style.display = 'flex';
        }

        // Auto-analyze the generated password
        setTimeout(() => {
            document.getElementById('password-input').value = password;
            this.analyzePassword(password);
        }, 100);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PasswordAnalyzer();
});
