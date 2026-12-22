@props(['url', 'brand' => null])
<tr>
<td class="header">
<a href="{{ $url }}" style="display: inline-block;">
@if ($brand === null)
<img src="{{ asset('images/mail-logo.png') }}" width="220" height="67" alt="{{ trim($slot) }}" style="display: block; width: 220px; max-width: 100%; height: auto; border: 0;">
@elseif ($brand['logo_url'])
<img src="{{ $brand['logo_url'] }}" alt="{{ $brand['name'] }}" style="display: block; max-width: 220px; max-height: 80px; width: auto; height: auto; border: 0;">
@else
{{ $brand['name'] }}
@endif
</a>
</td>
</tr>
