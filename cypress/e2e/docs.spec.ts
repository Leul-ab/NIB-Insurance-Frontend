describe('Documentation pages', () => {
  const pages = ['/', '/docs/frontend-screenshots-checklist']

  pages.forEach(page => {
    it(`renders ${page} and checks content + links`, () => {
      cy.visit(page)
      cy.get('main').should('exist')
      cy.get('main').find('h1, h2').should('have.length.greaterThan', 0)
      cy.checkLinks('main')
    })
  })

  it('navigates to docs from header (if present)', () => {
    cy.visit('/')
    cy.get('a').contains(/docs/i).click({ force: true })
    cy.location('pathname').should('include', '/docs')
    cy.get('main').should('exist')
  })
})
