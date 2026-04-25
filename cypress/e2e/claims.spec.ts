describe('Claims list — E2E', () => {
  beforeEach(() => {
    // Optionally stub API responses for deterministic tests
    cy.intercept('GET', '/api/claims*', (req) => {
      req.reply({
        statusCode: 200,
        body: {
          data: [
            { id: 1, title: 'Policy 123', status: 'open' },
            { id: 2, title: 'Policy 456', status: 'closed' },
          ],
          total: 2,
        },
      })
    }).as('getClaims')
  })

  it('logs in and shows claims list (desktop)', () => {
    // Use UI login or a programmatic approach depending on your app
    cy.loginUi('test-user@example.com', 'Password123')
    cy.url().should('include', '/dashboard')

    cy.visit('/claims')
    cy.wait('@getClaims')
    cy.get('[data-cy=claims-table]').should('be.visible')
    cy.contains('Policy 123').should('exist')
  })

  it('filters claims by text and shows mobile layout', () => {
    cy.loginUi('test-user@example.com', 'Password123')
    cy.mobileViewport()
    cy.visit('/claims')
    cy.wait('@getClaims')

    cy.get('input[placeholder="Search claims"]').type('Policy 123')
    // debounce wait if your app debounces searches
    cy.wait(300)
    cy.contains('Policy 123').should('be.visible')
    // verify mobile card view is visible
    cy.get('[data-cy=claims-cards]').should('be.visible')
  })
})
