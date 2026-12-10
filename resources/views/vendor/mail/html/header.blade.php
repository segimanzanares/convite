@props(['url'])
<tr>
<td class="header">
<a href="{{ $url }}" style="display: inline-block;">
<img src="{{ asset('images/mail-logo.png') }}" width="220" height="67" alt="{{ trim($slot) }}" style="display: block; width: 220px; max-width: 100%; height: auto; border: 0;">
</a>
</td>
</tr>
