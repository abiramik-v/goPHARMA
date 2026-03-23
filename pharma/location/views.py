from django.shortcuts import render
from django.http import HttpResponse
from .models import Medicine, Pharmacy, Stock


# Create your views here.
def medicine_location(request):
    return HttpResponse(f"Location of pharmacy that has medicine with ID")

def medicine_search(request):
    query = request.GET.get('medicine_name')

    if query:
        # Search for medicines by name (case insensitive)
        medicines = Medicine.objects.filter(name__icontains=query)
        pharmacies = []
        for medicine in medicines:
            stocks = Stock.objects.filter(medicine=medicine, quantity__gt=0)
            for stock in stocks:
                pharmacies.append({
                    'pharmacy': stock.pharmacy,
                    'medicine': medicine,
                    'quantity': stock.quantity
                })
        
        return render(request, 'result.html', {
            'search_query': query,
            'pharmacies': pharmacies
        })

    return render(request, 'index.html')