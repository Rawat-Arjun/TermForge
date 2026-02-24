document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('termsForm');
    const steps = document.querySelectorAll('.form-step');
    const stepIndicators = document.querySelectorAll('.step');
    const nextBtns = document.querySelectorAll('.next-step');
    const prevBtns = document.querySelectorAll('.prev-step');
    const toggleBtns = document.querySelectorAll('.toggle-btn');
    const urlGroup = document.getElementById('urlGroup');
    const resultsSection = document.getElementById('results');
    const docContent = document.getElementById('docContent');
    const copyBtn = document.getElementById('copyBtn');
    
    let currentStep = 1;

    // Toggle logic
    toggleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            toggleBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            if (btn.dataset.type === 'app') {
                urlGroup.style.display = 'block';
            } else {
                urlGroup.style.display = 'block'; // Or hide if strictly website? Logic says "Website URL (optional if App selected)"
            }
        });
    });

    // Navigation logic
    nextBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (validateStep(currentStep)) {
                currentStep++;
                updateSteps();
            }
        });
    });

    prevBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            currentStep--;
            updateSteps();
        });
    });

    function updateSteps() {
        steps.forEach((step, idx) => {
            step.classList.toggle('active', idx + 1 === currentStep);
        });
        stepIndicators.forEach((ind, idx) => {
            ind.classList.toggle('active', idx + 1 <= currentStep);
        });
    }

    function validateStep(step) {
        const currentStepEl = document.getElementById(`step${step}`);
        const inputs = currentStepEl.querySelectorAll('input[required]');
        let valid = true;
        inputs.forEach(input => {
            if (!input.value) {
                valid = false;
                input.style.borderColor = 'red';
            } else {
                input.style.borderColor = '';
            }
        });
        return valid;
    }

    // Form Submission / Generation
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Show loading state (could add animation here)
        const btn = form.querySelector('button[type="submit"]');
        const originalText = btn.innerText;
        btn.innerText = 'Generating...';
        btn.disabled = true;

        setTimeout(() => {
            const formData = new FormData(form);
            const data = {
                company: document.getElementById('appName').value,
                url: document.getElementById('websiteUrl').value,
                email: document.getElementById('email').value,
                jurisdiction: document.getElementById('jurisdiction').value,
                serviceType: document.getElementById('serviceType').value,
                accounts: document.querySelector('input[name="accounts"]:checked').value,
                payments: document.querySelector('input[name="payments"]:checked').value,
                sub: document.querySelector('input[name="sub"]:checked').value,
                refund: document.querySelector('input[name="refund"]:checked').value,
                ip: document.querySelector('input[name="ip"]:checked').value,
                liability: document.querySelector('input[name="liability"]:checked').value,
                termination: document.querySelector('input[name="termination"]:checked').value
            };

            const generatedTerms = generateTerms(data);
            docContent.innerText = generatedTerms;
            resultsSection.classList.remove('hidden');
            resultsSection.scrollIntoView({ behavior: 'smooth' });
            
            btn.innerText = originalText;
            btn.disabled = false;
        }, 1500);
    });

    function generateTerms(data) {
        return `TERMS AND CONDITIONS
Last Updated: ${new Date().toLocaleDateString()}

1. INTRODUCTION
Welcome to ${data.company}. These Terms and Conditions govern your use of our ${data.serviceType} service located at ${data.url || 'our application'}. By accessing or using our service, you agree to be bound by these terms.

2. USER ACCOUNTS
${data.accounts === 'yes' ? 'To use certain features of the service, you must register for an account. You are responsible for maintaining the confidentiality of your account credentials.' : 'User registration is not strictly required for basic use, but certain features may be limited.'}

3. PAYMENTS AND SUBSCRIPTIONS
${data.payments === 'yes' ? 'We use third-party payment processors to handle transactions. By making a purchase, you agree to their terms as well.' : 'No payment processing is currently integrated into the service.'}
${data.sub === 'yes' ? 'Our service operates on a subscription model. Fees are billed in advance on a recurring basis.' : ''}
${data.refund === 'yes' ? 'We offer a refund policy for eligible transactions. Please contact ${data.email} for refund requests.' : 'All sales are final.'}

4. INTELLECTUAL PROPERTY
${data.ip === 'yes' ? 'All content, trademarks, and data on this service are the property of ${data.company}. You may not reproduce or reuse any content without express permission.' : 'Content on this service is provided for your information and personal use.'}

5. TERMINATION
${data.termination === 'yes' ? 'We reserve the right to terminate or suspend your access to the service at any time, without prior notice, for conduct that we believe violates these Terms.' : 'Users may stop using the service at any time.'}

6. LIMITATION OF LIABILITY
${data.liability === 'yes' ? 'To the maximum extent permitted by law, ${data.company} shall not be liable for any indirect, incidental, or consequential damages arising out of your use of the service.' : 'We strive for accuracy but provide the service "as is".'}

7. GOVERNING LAW
These terms shall be governed by and construed in accordance with the laws of ${data.jurisdiction}.

8. CONTACT US
If you have any questions about these Terms, please contact us at ${data.email}.`;
    }

    // Copy to clipboard
    copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(docContent.innerText).then(() => {
            const originalText = copyBtn.innerText;
            copyBtn.innerText = 'Copied!';
            setTimeout(() => copyBtn.innerText = originalText, 2000);
        });
    });

    // Download TXT
    document.getElementById('downloadTxt').addEventListener('click', () => {
        const element = document.createElement('a');
        const file = new Blob([docContent.innerText], {type: 'text/plain'});
        element.href = URL.createObjectURL(file);
        element.download = "terms-and-conditions.txt";
        document.body.appendChild(element);
        element.click();
    });

    // Download DOC (Simplified)
    document.getElementById('downloadDoc').addEventListener('click', () => {
        const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'></head><body>";
        const footer = "</body></html>";
        const sourceHTML = header + docContent.innerText.replace(/\n/g, '<br>') + footer;
        
        const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
        const fileLink = document.createElement("a");
        document.body.appendChild(fileLink);
        fileLink.href = source;
        fileLink.download = 'terms-and-conditions.doc';
        fileLink.click();
        document.body.removeChild(fileLink);
    });
});
