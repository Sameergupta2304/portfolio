import logging

from django.conf import settings
from django.core.mail import EmailMessage
from rest_framework import mixins, status, viewsets
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from apps.accounts.permissions import IsOwner

from .models import ContactMessage
from .serializers import ContactCreateSerializer, ContactMessageSerializer

logger = logging.getLogger(__name__)


def client_ip(request):
    forwarded = request.META.get("HTTP_X_FORWARDED_FOR")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR")


class ContactCreateView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "contact"

    def post(self, request):
        serializer = ContactCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        message = serializer.save(
            ip_address=client_ip(request),
            user_agent=request.META.get("HTTP_USER_AGENT", "")[:300],
        )

        recipient = settings.CONTACT_NOTIFICATION_EMAIL
        if recipient:
            email = EmailMessage(
                subject=f"Portfolio enquiry: {message.subject}",
                body=(
                    f"From: {message.name} <{message.email}>\n\n"
                    f"{message.message}\n\n"
                    f"Received: {message.created_at:%Y-%m-%d %H:%M} UTC"
                ),
                from_email=settings.DEFAULT_FROM_EMAIL,
                to=[recipient],
                reply_to=[message.email],
            )
            try:
                email.send(fail_silently=False)
            except Exception:  # pragma: no cover - SMTP failures shouldn't lose the message
                logger.exception("Contact notification email failed to send")

        return Response(
            {"detail": "Thank you - your message has been received."},
            status=status.HTTP_201_CREATED,
        )


class ContactMessageViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    queryset = ContactMessage.objects.all()
    serializer_class = ContactMessageSerializer
    permission_classes = [IsOwner]

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.request.query_params.get("unread") in {"1", "true"}:
            queryset = queryset.filter(is_read=False)
        return queryset

    def partial_update(self, request, *args, **kwargs):
        kwargs["partial"] = True
        return self.update(request, *args, **kwargs)
