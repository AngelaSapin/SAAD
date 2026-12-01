// Calendar Widget JavaScript

class CalendarWidget {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.events = [];
        this.currentDate = new Date();
        this.selectedDate = null;
        this.loading = true;
        this.init();
    }

    async init() {
        await this.loadEvents();
        this.render();
        this.attachEventListeners();
    }

    async loadEvents() {
        try {
            // Fetch events from the public API
            const response = await fetch('../api/public-events.php');
            const data = await response.json();
            
            if (data.success && data.events) {
                this.events = data.events;
            } else {
                console.error('Failed to load events:', data.message);
                this.events = [];
            }
        } catch (error) {
            console.error('Error fetching events:', error);
            this.events = [];
        } finally {
            this.loading = false;
        }
    }

    render() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        this.container.innerHTML = `
            <div class="calendar-widget">
                <div class="calendar-header">
                    <h3>
                        <i class="fas fa-calendar-alt"></i>
                        Campus Calendar
                    </h3>
                    <div class="calendar-nav">
                        <button id="prevMonth" aria-label="Previous month">
                            <i class="fas fa-chevron-left"></i>
                        </button>
                        <span class="calendar-month">${this.getMonthName(month)} ${year}</span>
                        <button id="nextMonth" aria-label="Next month">
                            <i class="fas fa-chevron-right"></i>
                        </button>
                    </div>
                </div>
                <div class="calendar-body">
                    <div class="calendar-grid">
                        ${this.renderDayHeaders()}
                        ${this.renderDays(year, month)}
                    </div>
                    <div class="calendar-events">
                        <h4><i class="fas fa-list"></i> Upcoming Events</h4>
                        <div class="event-list">
                            ${this.renderUpcomingEvents()}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderDayHeaders() {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        return days.map(day => `<div class="calendar-day-header">${day}</div>`).join('');
    }

    renderDays(year, month) {
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrevMonth = new Date(year, month, 0).getDate();
        const today = new Date();
        
        let html = '';
        
        // Previous month days
        for (let i = firstDay - 1; i >= 0; i--) {
            const day = daysInPrevMonth - i;
            html += `<div class="calendar-day other-month">${day}</div>`;
        }
        
        // Current month days
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const hasEvent = this.hasEventOnDate(date);
            const isToday = date.toDateString() === today.toDateString();
            
            let classes = 'calendar-day';
            if (isToday) classes += ' today';
            if (hasEvent) classes += ' has-event';
            
            html += `<div class="${classes}" data-date="${date.toISOString()}">${day}</div>`;
        }
        
        // Next month days
        const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;
        const remainingCells = totalCells - (firstDay + daysInMonth);
        for (let day = 1; day <= remainingCells; day++) {
            html += `<div class="calendar-day other-month">${day}</div>`;
        }
        
        return html;
    }

    renderUpcomingEvents() {
        const now = new Date();
        const upcomingEvents = this.events
            .filter(event => new Date(event.date) >= now)
            .sort((a, b) => new Date(a.date) - new Date(b.date))
            .slice(0, 5);
        
        if (upcomingEvents.length === 0) {
            return '<div class="no-events">No upcoming events scheduled</div>';
        }
        
        return upcomingEvents.map(event => {
            const eventDate = new Date(event.date);
            const dateStr = eventDate.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric', 
                year: 'numeric' 
            });
            
            return `
                <div class="event-item">
                    <div class="event-date">
                        <i class="fas fa-calendar-day"></i>
                        ${dateStr}
                    </div>
                    <div class="event-title">${event.title}</div>
                    <div class="event-description">${event.description || ''}</div>
                </div>
            `;
        }).join('');
    }

    hasEventOnDate(date) {
        return this.events.some(event => {
            const eventDate = new Date(event.date);
            return eventDate.toDateString() === date.toDateString();
        });
    }

    getMonthName(month) {
        const months = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ];
        return months[month];
    }

    attachEventListeners() {
        const prevBtn = document.getElementById('prevMonth');
        const nextBtn = document.getElementById('nextMonth');
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                this.currentDate.setMonth(this.currentDate.getMonth() - 1);
                this.render();
                this.attachEventListeners();
            });
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                this.currentDate.setMonth(this.currentDate.getMonth() + 1);
                this.render();
                this.attachEventListeners();
            });
        }
    }

    async refresh() {
        this.loading = true;
        this.render();
        await this.loadEvents();
        this.render();
    }
}

// Initialize calendars when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Check which page we're on and initialize appropriate calendar
    const homepageCalendar = document.getElementById('homepage-calendar');
    const anabuCalendar = document.getElementById('anabu-calendar');
    const carbagCalendar = document.getElementById('carbag-calendar');
    
    // All calendars now fetch from the same API managed by admin
    if (homepageCalendar) {
        new CalendarWidget('homepage-calendar');
    }
    
    if (anabuCalendar) {
        new CalendarWidget('anabu-calendar');
    }
    
    if (carbagCalendar) {
        new CalendarWidget('carbag-calendar');
    }
});
