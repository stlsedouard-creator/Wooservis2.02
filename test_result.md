#====================================================================================================
# START - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================

# THIS SECTION CONTAINS CRITICAL TESTING INSTRUCTIONS FOR BOTH AGENTS
# BOTH MAIN_AGENT AND TESTING_AGENT MUST PRESERVE THIS ENTIRE BLOCK

# Communication Protocol:
# If the `testing_agent` is available, main agent should delegate all testing tasks to it.
#
# You have access to a file called `test_result.md`. This file contains the complete testing state
# and history, and is the primary means of communication between main and the testing agent.
#
# Main and testing agents must follow this exact format to maintain testing data. 
# The testing data must be entered in yaml format Below is the data structure:
# 
## user_problem_statement: {problem_statement}
## backend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.py"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## frontend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.js"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## metadata:
##   created_by: "main_agent"
##   version: "1.0"
##   test_sequence: 0
##   run_ui: false
##
## test_plan:
##   current_focus:
##     - "Task name 1"
##     - "Task name 2"
##   stuck_tasks:
##     - "Task name with persistent issues"
##   test_all: false
##   test_priority: "high_first"  # or "sequential" or "stuck_first"
##
## agent_communication:
##     -agent: "main"  # or "testing" or "user"
##     -message: "Communication message between agents"

# Protocol Guidelines for Main agent
#
# 1. Update Test Result File Before Testing:
#    - Main agent must always update the `test_result.md` file before calling the testing agent
#    - Add implementation details to the status_history
#    - Set `needs_retesting` to true for tasks that need testing
#    - Update the `test_plan` section to guide testing priorities
#    - Add a message to `agent_communication` explaining what you've done
#
# 2. Incorporate User Feedback:
#    - When a user provides feedback that something is or isn't working, add this information to the relevant task's status_history
#    - Update the working status based on user feedback
#    - If a user reports an issue with a task that was marked as working, increment the stuck_count
#    - Whenever user reports issue in the app, if we have testing agent and task_result.md file so find the appropriate task for that and append in status_history of that task to contain the user concern and problem as well 
#
# 3. Track Stuck Tasks:
#    - Monitor which tasks have high stuck_count values or where you are fixing same issue again and again, analyze that when you read task_result.md
#    - For persistent issues, use websearch tool to find solutions
#    - Pay special attention to tasks in the stuck_tasks list
#    - When you fix an issue with a stuck task, don't reset the stuck_count until the testing agent confirms it's working
#
# 4. Provide Context to Testing Agent:
#    - When calling the testing agent, provide clear instructions about:
#      - Which tasks need testing (reference the test_plan)
#      - Any authentication details or configuration needed
#      - Specific test scenarios to focus on
#      - Any known issues or edge cases to verify
#
# 5. Call the testing agent with specific instructions referring to test_result.md
#
# IMPORTANT: Main agent must ALWAYS update test_result.md BEFORE calling the testing agent, as it relies on this file to understand what to test next.

#====================================================================================================
# END - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================



#====================================================================================================
# Testing Data - Main Agent and testing sub agent both should log testing data below this section
#====================================================================================================

user_problem_statement: |
  Wooservis - Plateforme de cartes-cadeaux payées en crypto (style CryptoRefills).
  Phase 1 demandée par l'utilisateur:
  - Bouton WhatsApp flottant (lien: https://wa.me/qr/EZGPQPAES6UOG1)
  - Système administrateur sécurisé (admin@wooservis.com / Admin1 bootstrap, forced password change)
  - Gestion utilisateurs (voir/bloquer/débloquer/suspendre/supprimer)
  - Gestion commandes (voir/valider/annuler/livrer/rechercher)
  - Tableau de bord admin (stats, top produits, activité récente, CA)
  - Inscription sécurisée (email unique, mot de passe 8+ caractères)
  - Multi-quantité au panier (déjà présent)

backend:
  - task: "Auth: register, login, me, change-password"
    implemented: true
    working: true
    file: "backend/routes_auth.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        - working: "NA"
          agent: "main"
          comment: "JWT + bcrypt. Validates email unique, password min 8. Admin requires min 12 chars on change-password."
        - working: true
          agent: "testing"
          comment: "✓ All auth endpoints working correctly. Tested: register with validation (duplicate email->409, password<8->400), login (success + wrong password->401), /auth/me (with/without token), change-password (admin 12+ chars validation). All responses correct."

  - task: "Bootstrap admin on startup"
    implemented: true
    working: true
    file: "backend/auth.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        - working: "NA"
          agent: "main"
          comment: "Creates admin@wooservis.com / Admin1 if no admin exists, with must_change_password=true."
        - working: true
          agent: "testing"
          comment: "✓ Bootstrap admin working perfectly. Login successful with admin@wooservis.com / Admin1, must_change_password=true returned correctly. After password change to 12+ chars, flag correctly set to false."

  - task: "Admin: dashboard stats"
    implemented: true
    working: true
    file: "backend/routes_admin.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        - working: "NA"
          agent: "main"
          comment: "Returns user count, orders, products, revenue (total/today/month), top products, recent activity."
        - working: true
          agent: "testing"
          comment: "✓ Dashboard endpoint working correctly. Returns all required fields: stats (users, orders, products, revenue_total, revenue_today, revenue_month), top_products, recent_orders, recent_users, recent_logs. All data structures correct."

  - task: "Admin: user management"
    implemented: true
    working: true
    file: "backend/routes_admin.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        - working: "NA"
          agent: "main"
          comment: "List/get/block/unblock/suspend(days)/delete. Cannot block/suspend/delete admins. All actions logged."
        - working: true
          agent: "testing"
          comment: "✓ User management fully functional. Tested: list users, search with filters (q + status), get user details with orders, block/unblock user (blocked user gets 403 on /auth/me), suspend with days parameter, delete user (verified 404 after deletion). Admin protection working (cannot block admin->403)."

  - task: "Admin: orders management"
    implemented: true
    working: true
    file: "backend/routes_admin.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        - working: "NA"
          agent: "main"
          comment: "List/get/validate/cancel/deliver. Cancel refunds balance if paid from balance."
        - working: true
          agent: "testing"
          comment: "✓ Order management working correctly. Tested: list orders, validate order (pending->validated), deliver order (validated->delivered), cancel order. All status transitions working as expected."

  - task: "Admin: topups validation"
    implemented: true
    working: true
    file: "backend/routes_admin.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        - working: "NA"
          agent: "main"
          comment: "List/validate/reject. Validation credits user balance."
        - working: true
          agent: "testing"
          comment: "✓ Topup validation working perfectly. Tested: list topups, validate topup. User balance correctly credited after validation (verified balance increased from 0.0 to 50.0 after validating 50€ topup)."

  - task: "User orders create + mine"
    implemented: true
    working: true
    file: "backend/routes_user.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        - working: "NA"
          agent: "main"
          comment: "Supports payment_method=balance (debits balance, status=validated) or crypto (status=pending)."
        - working: true
          agent: "testing"
          comment: "✓ Order creation working correctly. Tested: crypto payment (status=pending), balance payment with insufficient funds (400 'Solde insuffisant'), balance payment with sufficient funds (status=validated, balance correctly debited including 0.5€ fees), GET /orders/me returns user orders."

  - task: "User topups create + mine"
    implemented: true
    working: true
    file: "backend/routes_user.py"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false
    status_history:
        - working: "NA"
          agent: "main"
          comment: "Creates topup with status=pending. Validates trans_code >=4 chars, amount >0."
        - working: true
          agent: "testing"
          comment: "✓ Topup creation working correctly. Tested: valid topup creation (status=pending), empty trans_code rejection (400), amount=0 rejection (400), GET /topups/me returns user topups. All validations working."

  - task: "Security: blocked/suspended user cannot use auth-required endpoints"
    implemented: true
    working: true
    file: "backend/auth.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        - working: "NA"
          agent: "main"
          comment: "get_current_user enforces status checks; auto-unsuspend if expired."
        - working: true
          agent: "testing"
          comment: "✓ Security working correctly. Tested: blocked user cannot access /auth/me (403), non-admin user cannot access /admin/* endpoints (403), suspended user status correctly set with suspended_until timestamp. All security checks functioning properly."

frontend:
  - task: "WhatsApp floating button on all public pages"
    implemented: true
    working: "NA"
    file: "frontend/src/components/WhatsAppFloating.jsx"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false
    status_history:
        - working: "NA"
          agent: "main"
          comment: "Bottom-right, hidden on /admin/*. Visual verified via screenshot."

  - task: "Admin pages (login, dashboard, users, orders, topups, force pw change)"
    implemented: true
    working: "NA"
    file: "frontend/src/pages/admin/*"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        - working: "NA"
          agent: "main"
          comment: "Built but not auto-tested. Admin login page visually verified."

  - task: "Frontend auth wired to backend"
    implemented: true
    working: "NA"
    file: "frontend/src/context/AppContext.jsx, src/lib/api.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        - working: "NA"
          agent: "main"
          comment: "JWT stored in localStorage, axios interceptor, refreshUser on mount."

metadata:
  created_by: "main_agent"
  version: "1.0"
  test_sequence: 1
  run_ui: false

test_plan:
  current_focus: []
  stuck_tasks: []
  test_all: false
  test_priority: "high_first"

  - task: "Catalog: products CRUD + activation toggle"
    implemented: true
    working: "NA"
    file: "backend/routes_catalog.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
        - working: "NA"
          agent: "main"
          comment: "Public list (active only), admin list (all), create/update/delete/toggle. 24 products seeded on startup."

  - task: "Catalog: categories CRUD"
    implemented: true
    working: "NA"
    file: "backend/routes_catalog.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
        - working: "NA"
          agent: "main"
          comment: "Public list + admin CRUD. 8 categories seeded. Cannot delete if products reference it."

  - task: "Site settings GET/PUT"
    implemented: true
    working: "NA"
    file: "backend/routes_catalog.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
        - working: "NA"
          agent: "main"
          comment: "Single document with id=main. Public GET, admin PUT. All admin actions logged."

  - task: "Financial reports + CSV export"
    implemented: true
    working: "NA"
    file: "backend/routes_catalog.py"
    stuck_count: 0
    priority: "medium"
    needs_retesting: true
    status_history:
        - working: "NA"
          agent: "main"
          comment: "GET /admin/reports/finance returns revenue (total/today/month), refunds, by payment method. /admin/reports/export?kind=orders|users|topups returns CSV file."

agent_communication:
    - agent: "main"
      message: |
        Phase 2 backend ready. Please test these new endpoints:
        
        1. GET /api/products -> public list (only active products, 24 seeded).
        2. GET /api/products?category=streaming -> filtered by category.
        3. GET /api/products/{id} -> single product (only if active).
        4. GET /api/categories -> 8 categories seeded.
        5. GET /api/settings -> returns default settings or stored ones.
        
        Admin endpoints (require admin login + change initial password Admin1 -> 12+ char password):
        6. GET /api/admin/products -> list ALL products including inactive.
        7. POST /api/admin/products with {name, category, ...} -> create.
        8. PUT /api/admin/products/{id} -> update partial.
        9. POST /api/admin/products/{id}/toggle -> flip active flag.
        10. DELETE /api/admin/products/{id}.
        
        11. POST /api/admin/categories {name, name_en, name_es, icon} -> create.
        12. PUT /api/admin/categories/{id}.
        13. DELETE /api/admin/categories/{id} -> should 400 if products use it.
        
        14. PUT /api/admin/settings {site_name, hero_title, ...} partial update.
        15. After updating site_name, GET /api/settings should return the new value.
        
        16. GET /api/admin/reports/finance -> stats object.
        17. GET /api/admin/reports/export?kind=orders -> CSV file (Content-Type text/csv).
        18. GET /api/admin/reports/export?kind=users -> CSV.
        19. GET /api/admin/reports/export?kind=topups -> CSV.
        20. GET /api/admin/reports/export?kind=invalid -> 400.
        
        All admin endpoints must reject non-admin tokens (403).
        Bootstrap admin currently exists with password Admin1 (must_change_password=true). Tests may need to change it first.


        1. Bootstrap admin should exist at startup (admin@wooservis.com / Admin1, must_change_password=true).
        2. Register a new user (test email uniqueness rejection + password <8 chars rejection).
        3. Login user. Try login with wrong credentials -> 401.
        4. Admin login -> must_change_password=true is returned. Change password (must be 12+ chars with upper, lower, digit, symbol).
        5. After admin password change, test full admin flow:
           - GET /api/admin/dashboard
           - GET /api/admin/users + search + status filter
           - Block/unblock/suspend(days=7)/delete a test user
           - Test order creation by user with payment_method=balance (should fail if balance=0)
           - Test order creation with payment_method=crypto -> status=pending
           - Admin validate/cancel/deliver order
           - Test topup creation by user -> status=pending
           - Admin validate topup -> user balance should be credited
        6. Test that blocked user cannot call /api/auth/me (403).
        7. Test that non-admin user cannot call /api/admin/* (403).
        
        Use BACKEND_URL from frontend/.env: REACT_APP_BACKEND_URL + /api
    - agent: "testing"
      message: |
        ✅ BACKEND TESTING COMPLETE - ALL TESTS PASSED (14/14)
        
        Comprehensive backend API testing completed successfully. All endpoints working correctly:
        
        ✓ Bootstrap admin login (admin@wooservis.com / Admin1) with must_change_password=true
        ✓ Admin password change with 12+ char validation
        ✓ User registration with validations (duplicate email->409, password<8->400)
        ✓ User login (success + wrong password->401)
        ✓ Auth /me endpoint (with/without token)
        ✓ Admin dashboard with all stats and recent activity
        ✓ Admin user management (list, search, get, block, unblock, suspend, delete)
        ✓ Admin order management (list, validate, deliver, cancel)
        ✓ Admin topup validation (balance correctly credited)
        ✓ User order creation (crypto->pending, balance->validated with deduction)
        ✓ User topup creation with validations
        ✓ Security: blocked users get 403, non-admin users cannot access admin endpoints
        
        Test file: /app/backend_test.py
        All backend tasks marked as working=true, needs_retesting=false.
