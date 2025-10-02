// Event outreach calculator application
class OutreachCalculator {
    constructor() {
        this.eventTypes = {
            "Large Event US": {
                connectionRequestsPerSignup: 42,
                dialsPerSignup: 100
            },
            "Small Event US": {
                connectionRequestsPerSignup: 65,
                dialsPerSignup: 100
            },
            "ROW Large Event": {
                connectionRequestsPerSignup: 65,
                dialsPerSignup: 100
            },
            "Rest of World Small Event": {
                connectionRequestsPerSignup: 48,
                dialsPerSignup: 100
            },
            "Virtual/Podcast": {
                connectionRequestsPerSignup: 35,
                dialsPerSignup: 60
            }
        };

        this.constraints = {
            connectionRequestsPerProfilePerWeek: 200,
            dialsPerHour: 100
        };

        this.strategyCombinations = [
            {connectionPercent: 100, dialingPercent: 0, label: "100% Connection Requests"},
            {connectionPercent: 75, dialingPercent: 25, label: "75% Connections, 25% Dialing"},
            {connectionPercent: 50, dialingPercent: 50, label: "50% Connections, 50% Dialing"},
            {connectionPercent: 25, dialingPercent: 75, label: "25% Connections, 75% Dialing"},
            {connectionPercent: 0, dialingPercent: 100, label: "100% Dialing"}
        ];

        this.initializeEventListeners();
    }

    initializeEventListeners() {
        const eventTypeSelect = document.getElementById('eventType');
        const eventTimingSelect = document.getElementById('eventTiming');
        const targetSignupsInput = document.getElementById('targetSignups');

        // Add event listeners with proper error handling
        if (eventTypeSelect) {
            eventTypeSelect.addEventListener('change', () => this.handleInputChange());
        }
        if (eventTimingSelect) {
            eventTimingSelect.addEventListener('change', () => this.handleInputChange());
        }
        if (targetSignupsInput) {
            targetSignupsInput.addEventListener('input', () => this.handleInputChange());
            // Ensure only positive numbers
            targetSignupsInput.addEventListener('blur', () => {
                if (targetSignupsInput.value && parseInt(targetSignupsInput.value) < 1) {
                    targetSignupsInput.value = 1;
                }
            });
        }
    }

    handleInputChange() {
        try {
            const eventType = document.getElementById('eventType').value;
            const eventTiming = parseInt(document.getElementById('eventTiming').value);
            const targetSignups = parseInt(document.getElementById('targetSignups').value);

            console.log('Input values:', { eventType, eventTiming, targetSignups });

            if (eventType && !isNaN(eventTiming) && !isNaN(targetSignups) && targetSignups > 0) {
                this.calculateAndDisplayResults(eventType, eventTiming, targetSignups);
                this.showResults();
            } else {
                this.hideResults();
            }
        } catch (error) {
            console.error('Error in handleInputChange:', error);
        }
    }

    calculateAndDisplayResults(eventType, eventTiming, targetSignups) {
        try {
            const eventData = this.eventTypes[eventType];
            
            if (!eventData) {
                console.error('Invalid event type:', eventType);
                return;
            }
            
            // Basic calculations
            const totalConnectionRequests = targetSignups * eventData.connectionRequestsPerSignup;
            const totalDials = targetSignups * eventData.dialsPerSignup;
            const linkedinProfiles = Math.ceil(totalConnectionRequests / (this.constraints.connectionRequestsPerProfilePerWeek * eventTiming));
            const dialingHours = totalDials / this.constraints.dialsPerHour;
            const totalLeads = totalConnectionRequests; // 1 lead per connection request

            console.log('Calculated metrics:', {
                totalConnectionRequests,
                totalDials,
                linkedinProfiles,
                dialingHours,
                totalLeads
            });

            // Update summary metrics
            this.updateSummaryMetrics({
                totalConnectionRequests,
                totalDials,
                linkedinProfiles,
                dialingHours,
                totalLeads
            });

            // Update conversion info
            this.updateConversionInfo(eventData);

            // Calculate and display strategy combinations
            this.calculateStrategyTable(eventType, eventTiming, targetSignups);
        } catch (error) {
            console.error('Error in calculateAndDisplayResults:', error);
        }
    }

    updateSummaryMetrics(metrics) {
        try {
            const elements = {
                totalConnectionRequests: document.getElementById('totalConnectionRequests'),
                totalDials: document.getElementById('totalDials'),
                linkedinProfiles: document.getElementById('linkedinProfiles'),
                dialingHours: document.getElementById('dialingHours'),
                totalLeads: document.getElementById('totalLeads')
            };

            if (elements.totalConnectionRequests) {
                elements.totalConnectionRequests.textContent = metrics.totalConnectionRequests.toLocaleString();
            }
            if (elements.totalDials) {
                elements.totalDials.textContent = metrics.totalDials.toLocaleString();
            }
            if (elements.linkedinProfiles) {
                elements.linkedinProfiles.textContent = metrics.linkedinProfiles.toLocaleString();
            }
            if (elements.dialingHours) {
                elements.dialingHours.textContent = metrics.dialingHours.toFixed(1);
            }
            if (elements.totalLeads) {
                elements.totalLeads.textContent = metrics.totalLeads.toLocaleString();
            }
        } catch (error) {
            console.error('Error updating summary metrics:', error);
        }
    }

    updateConversionInfo(eventData) {
        try {
            const connectionRateEl = document.getElementById('connectionRate');
            const dialRateEl = document.getElementById('dialRate');
            const conversionInfoSection = document.getElementById('conversionInfo');

            if (connectionRateEl) {
                connectionRateEl.textContent = eventData.connectionRequestsPerSignup;
            }
            if (dialRateEl) {
                dialRateEl.textContent = eventData.dialsPerSignup;
            }
            if (conversionInfoSection) {
                conversionInfoSection.classList.remove('hidden');
            }
        } catch (error) {
            console.error('Error updating conversion info:', error);
        }
    }

    calculateStrategyTable(eventType, eventTiming, targetSignups) {
        try {
            const eventData = this.eventTypes[eventType];
            const tableBody = document.getElementById('strategyTableBody');
            
            if (!tableBody) {
                console.error('Strategy table body not found');
                return;
            }

            tableBody.innerHTML = '';

            this.strategyCombinations.forEach((strategy, index) => {
                const row = this.calculateStrategyRow(strategy, eventData, eventTiming, targetSignups);
                const tr = document.createElement('tr');
                
                // Add special styling for balanced approaches
                if (strategy.connectionPercent === 50) {
                    tr.classList.add('strategy-row-balanced');
                } else if (strategy.connectionPercent === 75 || strategy.connectionPercent === 25) {
                    tr.classList.add('strategy-row-best');
                }

                tr.innerHTML = `
                    <td class="strategy-label">${strategy.label}</td>
                    <td class="strategy-number">${row.connectionRequests.toLocaleString()}</td>
                    <td class="strategy-number">${row.linkedinProfiles.toLocaleString()}</td>
                    <td class="strategy-number">${row.dials.toLocaleString()}</td>
                    <td class="strategy-number">${row.dialingHours.toFixed(1)}</td>
                    <td class="strategy-number">${row.totalLeads.toLocaleString()}</td>
                `;

                tableBody.appendChild(tr);
            });
        } catch (error) {
            console.error('Error calculating strategy table:', error);
        }
    }

    calculateStrategyRow(strategy, eventData, eventTiming, targetSignups) {
        try {
            // Calculate sign-ups from each approach
            const signupsFromConnections = Math.ceil((strategy.connectionPercent / 100) * targetSignups);
            const signupsFromDialing = Math.ceil((strategy.dialingPercent / 100) * targetSignups);

            // Calculate connection requests and dials needed
            const connectionRequests = signupsFromConnections * eventData.connectionRequestsPerSignup;
            const dials = signupsFromDialing * eventData.dialsPerSignup;

            // Calculate resources needed
            const linkedinProfiles = connectionRequests > 0 ? 
                Math.ceil(connectionRequests / (this.constraints.connectionRequestsPerProfilePerWeek * eventTiming)) : 0;
            const dialingHours = dials / this.constraints.dialsPerHour;
            const totalLeads = connectionRequests; // 1 lead per connection request

            return {
                connectionRequests,
                dials,
                linkedinProfiles,
                dialingHours,
                totalLeads
            };
        } catch (error) {
            console.error('Error calculating strategy row:', error);
            return {
                connectionRequests: 0,
                dials: 0,
                linkedinProfiles: 0,
                dialingHours: 0,
                totalLeads: 0
            };
        }
    }

    showResults() {
        try {
            const resultsSection = document.getElementById('results');
            if (resultsSection) {
                resultsSection.classList.remove('hidden');
                console.log('Results section shown');
            }
        } catch (error) {
            console.error('Error showing results:', error);
        }
    }

    hideResults() {
        try {
            const resultsSection = document.getElementById('results');
            const conversionInfoSection = document.getElementById('conversionInfo');
            
            if (resultsSection) {
                resultsSection.classList.add('hidden');
            }
            if (conversionInfoSection) {
                conversionInfoSection.classList.add('hidden');
            }
            console.log('Results section hidden');
        } catch (error) {
            console.error('Error hiding results:', error);
        }
    }
}

// Initialize the calculator when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing calculator');
    try {
        const calculator = new OutreachCalculator();
        console.log('Calculator initialized successfully');
        
        // Test that all elements exist
        const requiredElements = [
            'eventType', 'eventTiming', 'targetSignups', 'results',
            'totalConnectionRequests', 'totalDials', 'linkedinProfiles', 
            'dialingHours', 'totalLeads', 'strategyTableBody'
        ];
        
        requiredElements.forEach(id => {
            const element = document.getElementById(id);
            if (!element) {
                console.warn(`Element with id '${id}' not found`);
            } else {
                console.log(`Element '${id}' found`);
            }
        });
        
    } catch (error) {
        console.error('Error initializing calculator:', error);
    }
});

// Add smooth scrolling when results appear
function scrollToResults() {
    setTimeout(() => {
        const resultsSection = document.getElementById('results');
        if (resultsSection && !resultsSection.classList.contains('hidden')) {
            resultsSection.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'start' 
            });
        }
    }, 100);
}

// Add event listener for scrolling to results
document.addEventListener('DOMContentLoaded', () => {
    const eventTypeSelect = document.getElementById('eventType');
    if (eventTypeSelect) {
        eventTypeSelect.addEventListener('change', scrollToResults);
    }
});