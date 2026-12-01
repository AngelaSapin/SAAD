// Search Page JavaScript - Enhanced with comprehensive content
document.addEventListener('DOMContentLoaded', function() {
    const searchQuery = sessionStorage.getItem('searchQuery');
    const searchResults = document.getElementById('search-results');
    const searchQueryDisplay = document.getElementById('search-query-display');
    
    if (searchQuery) {
        searchQueryDisplay.textContent = `Results for: "${searchQuery}"`;
        performSearch(searchQuery);
    } else {
        searchResults.innerHTML = '<p class="no-results">No search query provided. Please use the search box to find content.</p>';
    }
    
    // Initialize search overlay on this page too
    if (typeof openSearchOverlay !== 'undefined') {
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.value = searchQuery || '';
        }
    }
});

function performSearch(query) {
    const searchResults = document.getElementById('search-results');
    
    // Comprehensive search database - includes pages, programs, facilities, and dynamic content
    const searchableContent = [
        // Campus Pages
        {
            title: "SPIST Anabu Campus",
            description: "Located in the heart of Imus, Cavite. Offering programs in Accountancy, Business Administration, Tourism and Hospitality Management, Engineering and Computer Studies, and Education. Main college campus with modern facilities.",
            url: "../anabu/index.html",
            category: "Campus",
            keywords: "anabu, college, university, imus, cavite, main campus"
        },
        {
            title: "SPIST Carsadang Bago Campus",
            description: "Senior High School campus offering STEM, HUMMS, ICT, and ABM tracks. Modern facilities designed for quality secondary education with dedicated laboratories and learning spaces.",
            url: "../carsadangbago/index.html",
            category: "Campus",
            keywords: "carsadang bago, senior high, shs, stem, humms, ict, abm"
        },
        
        // Academic Programs - Anabu Campus (College)
        {
            title: "Bachelor of Science in Accountancy (BSA)",
            description: "Develop expertise in financial accounting, auditing, taxation, and business management. Prepares students for CPA board examination and careers in public accounting, corporate finance, and government agencies.",
            url: "../anabu/index.html#accountancy",
            category: "College Program",
            keywords: "accountancy, bsa, cpa, accounting, finance, auditing, taxation"
        },
        {
            title: "Bachelor of Science in Business Administration (BSBA)",
            description: "Master business principles, leadership skills, marketing strategies, and corporate management. Specializations in Marketing, Financial Management, and Human Resource Development.",
            url: "../anabu/index.html#business",
            category: "College Program",
            keywords: "business, bsba, management, marketing, finance, hrm, entrepreneurship"
        },
        {
            title: "Bachelor of Science in Tourism Management (BSTM)",
            description: "Learn hospitality operations, travel and tours management, event planning, and customer service excellence. Includes practical training in hotels, resorts, and tourism establishments.",
            url: "../anabu/index.html#tourism",
            category: "College Program",
            keywords: "tourism, bstm, hospitality, hotel, travel, tours, events"
        },
        {
            title: "Bachelor of Science in Computer Science (BSCS)",
            description: "Study programming, software development, data structures, algorithms, artificial intelligence, and cybersecurity. Prepare for careers in software engineering and IT industry.",
            url: "../anabu/index.html#computer",
            category: "College Program",
            keywords: "computer science, bscs, programming, coding, software, it, technology"
        },
        {
            title: "Bachelor of Science in Information Technology (BSIT)",
            description: "Focus on network administration, web development, database management, and IT infrastructure. Hands-on training with industry-standard tools and technologies.",
            url: "../anabu/index.html#it",
            category: "College Program",
            keywords: "information technology, bsit, networking, web development, database"
        },
        {
            title: "Bachelor of Elementary Education (BEEd)",
            description: "Train to become professional elementary school teachers with strong foundation in pedagogy, child psychology, and curriculum development.",
            url: "../anabu/index.html#education",
            category: "College Program",
            keywords: "education, beed, elementary, teaching, teacher, pedagogy"
        },
        {
            title: "Bachelor of Secondary Education (BSEd)",
            description: "Prepare for secondary school teaching careers with specializations in Mathematics, English, Science, and Filipino. Includes teaching practicum and modern pedagogical approaches.",
            url: "../anabu/index.html#secondary",
            category: "College Program",
            keywords: "education, bsed, secondary, teaching, teacher, high school"
        },
        
        // Senior High School Tracks - Carsadang Bago
        {
            title: "STEM Track - Science, Technology, Engineering, Mathematics",
            description: "Senior High School STEM strand for future engineers, scientists, mathematicians, and medical professionals. Strong foundation in calculus, physics, chemistry, and biology.",
            url: "../carsadangbago/index.html#stem",
            category: "SHS Track",
            keywords: "stem, science, technology, engineering, mathematics, senior high"
        },
        {
            title: "HUMSS Track - Humanities and Social Sciences",
            description: "Explore humanities, social sciences, philosophy, literature, and creative arts. Ideal preparation for law, social work, psychology, and communication courses.",
            url: "../carsadangbago/index.html#humss",
            category: "SHS Track",
            keywords: "humss, humanities, social sciences, literature, philosophy, senior high"
        },
        {
            title: "ICT Track - Information and Communications Technology",
            description: "Focus on programming, web development, computer systems servicing, and technical drafting. Gain practical skills for tech industry or IT college programs.",
            url: "../carsadangbago/index.html#ict",
            category: "SHS Track",
            keywords: "ict, information technology, programming, computer, web development, senior high"
        },
        {
            title: "ABM Track - Accountancy, Business and Management",
            description: "Business fundamentals including accounting, marketing, entrepreneurship, and business management. Perfect foundation for business-related college courses.",
            url: "../carsadangbago/index.html#abm",
            category: "SHS Track",
            keywords: "abm, accountancy, business, management, entrepreneurship, senior high"
        },
        
        // Facilities and Infrastructure
        {
            title: "Campus Facilities - Anabu",
            description: "Modern classrooms, computer laboratories, science labs, library, sports facilities, auditorium, cafeteria, and student lounges. Air-conditioned rooms with multimedia equipment.",
            url: "../gallery_section_anabu/index.html",
            category: "Facilities",
            keywords: "facilities, buildings, classrooms, laboratory, library, sports, anabu"
        },
        {
            title: "Campus Facilities - Carsadang Bago",
            description: "Contemporary learning spaces, specialized laboratories for STEM and ICT, multimedia rooms, library, covered courts, and recreational areas.",
            url: "../gallery_section_carbag/index.html",
            category: "Facilities",
            keywords: "facilities, buildings, classrooms, laboratory, library, sports, carsadang bago"
        },
        {
            title: "Computer Laboratory",
            description: "State-of-the-art computer labs with high-speed internet, modern workstations, programming software, and multimedia tools for hands-on learning.",
            url: "../gallery_section_anabu/index.html",
            category: "Facilities",
            keywords: "computer lab, laboratory, technology, computers, internet, it"
        },
        {
            title: "Science Laboratory",
            description: "Fully equipped physics, chemistry, and biology laboratories with modern equipment and safety features for experiments and research.",
            url: "../gallery_section_anabu/index.html",
            category: "Facilities",
            keywords: "science lab, laboratory, physics, chemistry, biology, experiments"
        },
        {
            title: "Library and Learning Resource Center",
            description: "Extensive collection of books, journals, digital resources, and study areas. Quiet reading spaces and research assistance available.",
            url: "../gallery_section_anabu/index.html",
            category: "Facilities",
            keywords: "library, books, research, study, learning resources"
        },
        
        // Information Pages
        {
            title: "About SPIST",
            description: "Home of the Spistians. For more than 26 years, SPIST has been recognized for its academic excellence, producing graduates who excel in their chosen fields.",
            url: "about.html",
            category: "About",
            keywords: "about, history, vision, mission, spist, spistians"
        },
        {
            title: "News and Updates",
            description: "Stay informed with the latest news, announcements, events, and updates from SPIST. Academic achievements, school activities, and community programs.",
            url: "news.html",
            category: "News",
            keywords: "news, announcements, updates, events, activities"
        },
        {
            title: "Admissions Information",
            description: "Learn about admission requirements, application process, enrollment schedules, entrance examinations, and scholarship opportunities. Step-by-step guide for new students.",
            url: "admissions.html",
            category: "Admissions",
            keywords: "admissions, enrollment, requirements, application, entrance exam, scholarship"
        },
        {
            title: "Admission Requirements",
            description: "Required documents and qualifications for college and senior high school admission. Includes grade requirements, entrance test info, and application deadlines.",
            url: "admissions.html#requirements",
            category: "Admissions",
            keywords: "requirements, documents, qualifications, grades, entrance"
        },
        {
            title: "Scholarship Programs",
            description: "Academic scholarships, financial assistance, and grants available for deserving students. Merit-based and need-based scholarship opportunities.",
            url: "admissions.html#scholarships",
            category: "Admissions",
            keywords: "scholarship, financial aid, grants, assistance, discount"
        },
        {
            title: "Contact Information",
            description: "Get in touch with SPIST. Visit our campuses, call us, or send us an email. Office hours, contact numbers, and location maps for both campuses.",
            url: "contact.html",
            category: "Contact",
            keywords: "contact, address, phone, email, location, directions"
        },
        {
            title: "Career Opportunities",
            description: "Join the SPIST family. View current job openings for teaching and non-teaching positions. Submit your application and be part of our team.",
            url: "careers.html",
            category: "Careers",
            keywords: "careers, jobs, employment, hiring, faculty, staff"
        },
        {
            title: "Alumni Network",
            description: "Connect with fellow SPIST graduates. Alumni association, events, reunions, and success stories of Spistians making a difference.",
            url: "alumni.html",
            category: "Alumni",
            keywords: "alumni, graduates, reunion, network, association"
        },
        
        // Services and Resources
        {
            title: "Student Services",
            description: "Guidance counseling, health services, student organizations, scholarship assistance, and career development programs available to all students.",
            url: "about.html#services",
            category: "Services",
            keywords: "student services, guidance, counseling, health, organizations"
        },
        {
            title: "Online Enrollment",
            description: "Convenient online enrollment system. Register for classes, check schedules, and complete enrollment from home.",
            url: "admissions.html#online",
            category: "Services",
            keywords: "online enrollment, registration, online application"
        },
        {
            title: "Campus Events Calendar",
            description: "View upcoming events, activities, holidays, and important dates. Academic calendar, enrollment periods, and special programs.",
            url: "../spist/index.html#events",
            category: "Events",
            keywords: "events, calendar, activities, schedule, dates"
        }
    ];
    
    // Perform comprehensive search
    const lowerQuery = query.toLowerCase();
    const results = searchableContent.filter(item => {
        const titleMatch = item.title.toLowerCase().includes(lowerQuery);
        const descMatch = item.description.toLowerCase().includes(lowerQuery);
        const catMatch = item.category.toLowerCase().includes(lowerQuery);
        const keyMatch = item.keywords.toLowerCase().includes(lowerQuery);
        
        return titleMatch || descMatch || catMatch || keyMatch;
    });
    
    // Display results with better formatting
    if (results.length > 0) {
        let html = `
            <div class="results-count">
                <i class="fas fa-check-circle"></i> 
                Found ${results.length} result${results.length > 1 ? 's' : ''} for "${query}"
            </div>
        `;
        
        results.forEach(result => {
            html += `
                <div class="search-result-item">
                    <span class="result-category">${result.category}</span>
                    <h3><a href="${result.url}">${highlightQuery(result.title, query)}</a></h3>
                    <p>${highlightQuery(result.description, query)}</p>
                    <a href="${result.url}" class="result-link">
                        <i class="fas fa-external-link-alt"></i> ${result.url}
                    </a>
                </div>
            `;
        });
        
        searchResults.innerHTML = html;
    } else {
        searchResults.innerHTML = `
            <div class="no-results">
                <i class="fas fa-search fa-3x"></i>
                <h3>No results found for "${escapeHtml(query)}"</h3>
                <p>Try different keywords or browse our main pages:</p>
                <div class="quick-links">
                    <a href="../spist/index.html" class="btn"><i class="fas fa-home"></i> Home</a>
                    <a href="../anabu/index.html" class="btn"><i class="fas fa-building"></i> Anabu Campus</a>
                    <a href="../carsadangbago/index.html" class="btn"><i class="fas fa-school"></i> Carsadang Bago Campus</a>
                    <a href="news.html" class="btn"><i class="fas fa-newspaper"></i> News</a>
                    <a href="admissions.html" class="btn"><i class="fas fa-user-graduate"></i> Admissions</a>
                    <a href="contact.html" class="btn"><i class="fas fa-envelope"></i> Contact</a>
                </div>
            </div>
        `;
    }
}

function highlightQuery(text, query) {
    if (!query) return text;
    const regex = new RegExp(`(${escapeRegex(query)})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function escapeRegex(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
