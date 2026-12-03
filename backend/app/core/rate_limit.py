
import os
from ipaddress import ip_address

from slowapi import Limiter
from slowapi.util import get_remote_address


def get_client_ip(request):
    forwarded_ip = request.headers.get("CF-Connecting-IP")

    if forwarded_ip:
        try:
            return str(ip_address(forwarded_ip.strip()))
        except ValueError:
            pass

    return get_remote_address(request)


limiter = Limiter(
    key_func=get_client_ip,
    storage_uri=os.getenv("REDIS_URL", "memory://"),
)
