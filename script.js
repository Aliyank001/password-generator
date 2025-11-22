// Password Generator JavaScript Logic
class PasswordGenerator {
    constructor() {
        this.characters = {
            lowercase: 'abcdefghijklmnopqrstuvwxyz',
            uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            numbers: '0123456789',
            symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
        };
        
        this.initializeElements();
        this.bindEvents();
        this.generatePassword(); // Generate initial password
    }
    
    initializeElements() {
        this.lengthSlider = document.getElementById('lengthSlider');
        this.lengthInput = document.getElementById('lengthInput');
        this.lengthValue = document.getElementById('lengthValue');
        this.passwordOutput = document.getElementById('passwordOutput');
        this.copyBtn = document.getElementById('copyBtn');
        this.generateBtn = document.getElementById('generateBtn');
        this.copyNotification = document.getElementById('copyNotification');
        
        this.checkboxes = {
            uppercase: document.getElementById('includeUppercase'),
            lowercase: document.getElementById('includeLowercase'),
            numbers: document.getElementById('includeNumbers'),
            symbols: document.getElementById('includeSymbols')
        };
        
        this.strengthFill = document.getElementById('strengthFill');
        this.strengthText = document.getElementById('strengthText');
    }
    
    bindEvents() {
        // Length controls
        this.lengthSlider.addEventListener('input', (e) => {
            this.updateLength(e.target.value);
        });
        
        this.lengthInput.addEventListener('input', (e) => {
            this.updateLength(e.target.value);
        });
        
        // Checkboxes
        Object.values(this.checkboxes).forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.generatePassword();
            });
        });
        
        // Buttons
        this.generateBtn.addEventListener('click', () => {
            this.generatePassword();
        });
        
        this.copyBtn.addEventListener('click', () => {
            this.copyToClipboard();
        });
        
        // Auto-generate on any change
        this.lengthSlider.addEventListener('input', () => {
            this.generatePassword();
        });
        
        this.lengthInput.addEventListener('input', () => {
            this.generatePassword();
        });
    }
    
    updateLength(value) {
        const length = Math.max(4, Math.min(50, parseInt(value) || 4));
        this.lengthSlider.value = length;
        this.lengthInput.value = length;
        this.lengthValue.textContent = length;
        this.generatePassword();
    }
    
    getSelectedCharacterSets() {
        let characterSet = '';
        const selected = [];
        
        if (this.checkboxes.uppercase.checked) {
            characterSet += this.characters.uppercase;
            selected.push('uppercase');
        }
        if (this.checkboxes.lowercase.checked) {
            characterSet += this.characters.lowercase;
            selected.push('lowercase');
        }
        if (this.checkboxes.numbers.checked) {
            characterSet += this.characters.numbers;
            selected.push('numbers');
        }
        if (this.checkboxes.symbols.checked) {
            characterSet += this.characters.symbols;
            selected.push('symbols');
        }
        
        return { characterSet, selected };
    }
    
    generatePassword() {
        const length = parseInt(this.lengthSlider.value);
        const { characterSet, selected } = this.getSelectedCharacterSets();
        
        if (characterSet.length === 0) {
            this.passwordOutput.value = 'Please select at least one character type';
            this.updateStrengthIndicator(0, 'None');
            return;
        }
        
        let password = '';
        
        // Ensure at least one character from each selected type
        selected.forEach(type => {
            const chars = this.characters[type];
            password += chars[Math.floor(Math.random() * chars.length)];
        });
        
        // Fill the rest of the password length
        for (let i = password.length; i < length; i++) {
            password += characterSet[Math.floor(Math.random() * characterSet.length)];
        }
        
        // Shuffle the password to avoid predictable patterns
        password = this.shuffleString(password);
        
        this.passwordOutput.value = password;
        this.calculateStrength(password, selected);
    }
    
    shuffleString(str) {
        return str.split('').sort(() => Math.random() - 0.5).join('');
    }
    
    calculateStrength(password, selectedTypes) {
        let score = 0;
        const length = password.length;
        
        // Length scoring
        if (length >= 8) score += 25;
        if (length >= 12) score += 25;
        if (length >= 16) score += 25;
        
        // Character type scoring
        score += selectedTypes.length * 10;
        
        // Bonus for variety
        if (selectedTypes.length >= 3) score += 15;
        if (selectedTypes.length === 4) score += 10;
        
        // Cap at 100
        score = Math.min(100, score);
        
        let strengthText = 'Weak';
        let color = '#dc3545';
        
        if (score >= 80) {
            strengthText = 'Very Strong';
            color = '#28a745';
        } else if (score >= 60) {
            strengthText = 'Strong';
            color = '#28a745';
        } else if (score >= 40) {
            strengthText = 'Medium';
            color = '#ffc107';
        } else if (score >= 20) {
            strengthText = 'Fair';
            color = '#fd7e14';
        }
        
        this.updateStrengthIndicator(score, strengthText, color);
    }
    
    updateStrengthIndicator(score, text, color = '#dc3545') {
        this.strengthFill.style.width = `${score}%`;
        this.strengthFill.style.backgroundColor = color;
        this.strengthText.textContent = text;
        this.strengthText.style.color = color;
    }
    
    async copyToClipboard() {
        const password = this.passwordOutput.value;
        
        if (!password || password === 'Please select at least one character type') {
            return;
        }
        
        try {
            await navigator.clipboard.writeText(password);
            this.showCopyNotification();
            
            // Visual feedback on copy button
            const originalIcon = this.copyBtn.innerHTML;
            this.copyBtn.innerHTML = '<i class="fas fa-check"></i>';
            this.copyBtn.style.background = '#28a745';
            
            setTimeout(() => {
                this.copyBtn.innerHTML = originalIcon;
                this.copyBtn.style.background = '#667eea';
            }, 1000);
            
        } catch (err) {
            // Fallback for older browsers
            this.passwordOutput.select();
            document.execCommand('copy');
            this.showCopyNotification();
        }
    }
    
    showCopyNotification() {
        this.copyNotification.classList.add('show');
        setTimeout(() => {
            this.copyNotification.classList.remove('show');
        }, 2000);
    }
}

// Initialize the password generator when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PasswordGenerator();
});

// Add some nice keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter to generate new password
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        document.getElementById('generateBtn').click();
    }
    
    // Ctrl/Cmd + C to copy (when password field is focused)
    if ((e.ctrlKey || e.metaKey) && e.key === 'c' && document.activeElement === document.getElementById('passwordOutput')) {
        document.getElementById('copyBtn').click();
    }
});