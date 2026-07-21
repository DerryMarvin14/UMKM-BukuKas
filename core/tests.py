from datetime import date
from django.contrib.auth.models import User
from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from rest_framework.authtoken.models import Token

from .models import Category, Transaction


class AuthTests(APITestCase):
    def test_register_creates_user_and_token(self):
        response = self.client.post('/api/auth/register/', {
            'username': 'budi',
            'email': 'budi@example.com',
            'password': 'rahasia123',
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(User.objects.filter(username='budi').exists())
        self.assertIn('token', response.data)

    def test_login_with_correct_credentials(self):
        User.objects.create_user(username='budi', password='rahasia123')
        response = self.client.post('/api/auth/login/', {
            'username': 'budi',
            'password': 'rahasia123',
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('token', response.data)

    def test_login_with_wrong_password_fails(self):
        User.objects.create_user(username='budi', password='rahasia123')
        response = self.client.post('/api/auth/login/', {
            'username': 'budi',
            'password': 'salahsandi',
        })
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class CategoryTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='budi', password='rahasia123')
        self.token = Token.objects.create(user=self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token.key}')

    def test_create_category(self):
        response = self.client.post('/api/categories/', {
            'name': 'Penjualan',
            'type': 'income',
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Category.objects.count(), 1)

    def test_user_only_sees_own_categories(self):
        other = User.objects.create_user(username='ani', password='rahasia123')
        Category.objects.create(owner=other, name='Rahasia', type='income')
        Category.objects.create(owner=self.user, name='Punyaku', type='income')

        response = self.client.get('/api/categories/')
        names = [c['name'] for c in response.data]
        self.assertIn('Punyaku', names)
        self.assertNotIn('Rahasia', names)

    def test_unauthenticated_request_is_rejected(self):
        self.client.credentials()
        response = self.client.get('/api/categories/')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)


class TransactionTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='budi', password='rahasia123')
        self.token = Token.objects.create(user=self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token.key}')
        self.category = Category.objects.create(owner=self.user, name='Penjualan', type='income')

    def test_create_transaction(self):
        response = self.client.post('/api/transactions/', {
            'category': self.category.id,
            'type': 'income',
            'amount': '150000',
            'date': str(date.today()),
            'description': 'Jual produk A',
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Transaction.objects.count(), 1)

    def test_category_type_mismatch_is_rejected(self):
        expense_cat = Category.objects.create(owner=self.user, name='Listrik', type='expense')
        response = self.client.post('/api/transactions/', {
            'category': expense_cat.id,
            'type': 'income',
            'amount': '50000',
            'date': str(date.today()),
        })
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_summary_calculates_totals_correctly(self):
        Transaction.objects.create(owner=self.user, category=self.category, type='income',
                                    amount=500000, date=date.today())
        expense_cat = Category.objects.create(owner=self.user, name='Bahan Baku', type='expense')
        Transaction.objects.create(owner=self.user, category=expense_cat, type='expense',
                                    amount=200000, date=date.today())

        response = self.client.get('/api/summary/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(float(response.data['total_income']), 500000)
        self.assertEqual(float(response.data['total_expense']), 200000)
        self.assertEqual(float(response.data['balance']), 300000)

    def test_user_cannot_access_others_transaction(self):
        other = User.objects.create_user(username='ani', password='rahasia123')
        other_cat = Category.objects.create(owner=other, name='Lain', type='income')
        tx = Transaction.objects.create(owner=other, category=other_cat, type='income',
                                         amount=100000, date=date.today())

        response = self.client.get(f'/api/transactions/{tx.id}/')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
