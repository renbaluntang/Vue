import { createRouter, createWebHistory } from 'vue-router';
import { useUserStore } from '../stores/useUserStore';

const routes = [
  // First-time setup, outside the portal layout: a new student has nothing
  // to navigate to until it is done.
  {
    path: '/welcome',
    name: 'welcome',
    component: () => import('../pages/portal/WelcomeSetupPage.vue'),
  },
  {
    path: '/',
    component: () => import('../components/layout/PortalLayout.vue'),
    children: [
      {
        path: '',
        name: 'dashboard',
        component: () => import('../pages/portal/DashboardPage.vue'),
      },
      {
        path: 'booking',
        name: 'booking',
        component: () => import('../pages/portal/BookingPage.vue'),
      },
      {
        path: 'analytics',
        name: 'analytics',
        component: () => import('../pages/portal/AnalyticsPage.vue'),
      },
      {
        path: 'history',
        name: 'history',
        component: () => import('../pages/portal/HistoryPage.vue'),
      },
      {
        path: 'writing',
        name: 'writing',
        component: () => import('../pages/portal/WritingPage.vue'),
      },
      {
        path: 'messages',
        name: 'messages',
        component: () => import('../pages/portal/MessagesPage.vue'),
      },
      {
        path: 'exams',
        name: 'exams',
        component: () => import('../pages/portal/ExamsPage.vue'),
      },
      {
        path: 'materials',
        name: 'materials',
        component: () => import('../pages/portal/MaterialsPage.vue'),
      },
      {
        path: 'feedback',
        name: 'feedback',
        component: () => import('../pages/portal/FeedbackPage.vue'),
      },
      {
        path: 'points',
        name: 'points',
        component: () => import('../pages/portal/PointHistoryPage.vue'),
      },
      {
        path: 'purchase',
        name: 'purchase',
        component: () => import('../pages/portal/PurchasePointsPage.vue'),
      },
      {
        path: 'refer',
        name: 'refer',
        component: () => import('../pages/portal/ReferPage.vue'),
      },
      {
        path: 'profile',
        name: 'profile',
        component: () => import('../pages/portal/ProfilePage.vue'),
      },
      // Redirect any old billing requests to analytics
      {
        path: 'billing',
        redirect: '/analytics',
      },
      // Retired routes (e.g. the old /counseling stub) land on the dashboard
      // rather than rendering an empty RouterView.
      {
        path: ':pathMatch(.*)*',
        redirect: '/',
      },
    ]
  }
];

let router;
export const getRouter = () => {
  if (!router) {
    router = createRouter({
      history: createWebHistory(`${import.meta.env.BASE_URL}student-portal`),
      routes,
    });

    // A student who hasn't completed their profile can't use the portal yet:
    // teachers and the booking emails need their name. ?new=1 (the sign-up
    // page's stand-in for the verification link) starts a new student; once
    // setup is done, /welcome has nothing left to show and goes home.
    router.beforeEach((to) => {
      const user = useUserStore();
      if (to.name === 'welcome' && to.query.new === '1') {
        user.startNewStudentSetup();
        return { name: 'welcome', replace: true };
      }
      if (user.setupPending && to.name !== 'welcome') return { name: 'welcome' };
      if (!user.setupPending && to.name === 'welcome') return '/';
      return true;
    });
  }
  return router;
};
