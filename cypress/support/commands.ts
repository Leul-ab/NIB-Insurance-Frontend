// Custom Cypress commands
// Example: programmatic login to speed up tests
Cypress.Commands.add('loginUi', (email: string, password: string) => {
  cy.visit('/login')
  cy.get('input[name="email"]').type(email)
  cy.get('input[name="password"]').type(password, { log: false })
  cy.get('button[type="submit"]').click()
})

// Example: set viewport for mobile tests
Cypress.Commands.add('mobileViewport', () => {
  cy.viewport(390, 844) // iPhone 13 size
})

// Check links inside a root element (internal links are requested; external links are validated for protocol)
Cypress.Commands.add('checkLinks', (rootSelector = 'main') => {
  cy.get(rootSelector).then($root => {
    const anchors = Array.from($root.find('a')) as HTMLAnchorElement[]
    const hrefs = anchors.map(a => a.getAttribute('href')).filter(Boolean) as string[]
    cy.wrap(hrefs).each(href => {
      if (!href) return
      if (href.startsWith('/')) {
        cy.request({ url: href, failOnStatusCode: false }).its('status').should('be.lt', 400)
      } else if (href.startsWith('#') || href.startsWith('mailto:')) {
        // in-page anchor or email — skip network check
      } else {
        // simple validation for external links (avoid cross-origin requests)
        expect(href).to.match(/^https?:\/\//)
      }
    })
  })
})

export {}
