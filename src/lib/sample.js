/* The starter sample shown on first load. */

const SAMPLE = `from django.db import models
from core.models import TimeStampModel

class Cart(TimeStampModel):
    account_user = models.ForeignKey("accounts.User", on_delete=models.PROTECT, related_name="carts")
    items = models.ManyToManyField("catalog.Product", related_name="carts")
    parent_cart = models.ForeignKey("self", null=True, blank=True, on_delete=models.SET_NULL, related_name="child_carts")

class ArTransaction(TimeStampModel):
    transaction_id = models.UUIDField()
    is_active = models.BooleanField(default=True)
    is_complete = models.BooleanField(default=False)

class ArTransactionAssociation(TimeStampModel):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name="ar_associations")
    ar_transaction = models.ForeignKey(ArTransaction, on_delete=models.CASCADE, related_name="associations")

class EbizTransaction(TimeStampModel):
    ar_transaction = models.OneToOneField(ArTransaction, on_delete=models.CASCADE, related_name="ebiz_transaction")
    ebiz_response = models.JSONField(null=True, blank=True)
    auth_amount = models.DecimalField(max_digits=10, decimal_places=2)
    is_success = models.BooleanField(default=False)
    status = models.CharField(max_length=50)

class OrderSchedule(TimeStampModel):
    order = models.OneToOneField("orders.Order", on_delete=models.PROTECT, related_name="order_schedule")
    status = models.CharField(max_length=50)
    scheduled_by = models.ForeignKey(USER, null=True, blank=True, on_delete=models.PROTECT)`;

export { SAMPLE };
