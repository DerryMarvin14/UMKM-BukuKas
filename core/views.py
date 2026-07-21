from datetime import date
from django.contrib.auth import authenticate
from django.shortcuts import render
from django.db.models import Sum, Q
from rest_framework import viewsets, status, generics, permissions
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Category, Transaction
from .serializers import RegisterSerializer, CategorySerializer, TransactionSerializer


# ---------- Frontend page views (render static HTML via templates) ----------

def index_view(request):
    return render(request, 'index.html')


def dashboard_view(request):
    return render(request, 'dashboard.html')


def transactions_view(request):
    return render(request, 'transactions.html')


def categories_view(request):
    return render(request, 'categories.html')


# ---------- Auth API ----------

class RegisterView(generics.CreateAPIView):
    queryset = None
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token, _ = Token.objects.get_or_create(user=user)
        return Response({'token': token.key, 'username': user.username}, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    username = request.data.get('username')
    password = request.data.get('password')
    user = authenticate(username=username, password=password)
    if user is None:
        return Response({'detail': 'Username atau password salah.'}, status=status.HTTP_400_BAD_REQUEST)
    token, _ = Token.objects.get_or_create(user=user)
    return Response({'token': token.key, 'username': user.username})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    request.user.auth_token.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


# ---------- Category & Transaction API ----------

class CategoryViewSet(viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Category.objects.filter(owner=self.request.user)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class TransactionViewSet(viewsets.ModelViewSet):
    serializer_class = TransactionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        qs = Transaction.objects.filter(owner=self.request.user)
        tx_type = self.request.query_params.get('type')
        category_id = self.request.query_params.get('category')
        start = self.request.query_params.get('start')
        end = self.request.query_params.get('end')
        if tx_type:
            qs = qs.filter(type=tx_type)
        if category_id:
            qs = qs.filter(category_id=category_id)
        if start:
            qs = qs.filter(date__gte=start)
        if end:
            qs = qs.filter(date__lte=end)
        return qs

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


# ---------- Summary / dashboard API ----------

class SummaryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        qs = Transaction.objects.filter(owner=request.user)

        start = request.query_params.get('start')
        end = request.query_params.get('end')
        if start:
            qs = qs.filter(date__gte=start)
        if end:
            qs = qs.filter(date__lte=end)

        total_income = qs.filter(type=Transaction.INCOME).aggregate(total=Sum('amount'))['total'] or 0
        total_expense = qs.filter(type=Transaction.EXPENSE).aggregate(total=Sum('amount'))['total'] or 0
        balance = total_income - total_expense

        by_category = (
            qs.values('category__name', 'type')
            .annotate(total=Sum('amount'))
            .order_by('-total')
        )

        return Response({
            'total_income': total_income,
            'total_expense': total_expense,
            'balance': balance,
            'by_category': list(by_category),
        })
